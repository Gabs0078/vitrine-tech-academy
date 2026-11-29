import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {setTimeout as sleep} from 'node:timers/promises';

const base = process.env.API_URL ?? 'http://127.0.0.1:8080';
const png = readFileSync(new URL(
  '../android/app/src/main/res/mipmap-mdpi/ic_launcher.png', import.meta.url,
));
const checksResilience = process.argv.includes('--resiliencia');
const suffix = randomUUID().slice(0, 8);
const input = {
  name: `Produto de verificação ${suffix}`,
  description: 'Produto temporário criado para verificar a integração.',
  priceInCents: 2590,
  category: 'Verificação',
  stock: 4,
};

function compose(...args) {
  return execFileSync('docker', ['compose', ...args], {
    encoding: 'utf8',
    timeout: 60_000,
  }).trim();
}

function redis(...args) {
  return compose('exec', '-T', 'redis', 'redis-cli', '--raw', ...args);
}

async function request(path, status, {method = 'GET', body, token} = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  const response = await fetch(base + path, {
    method, headers, body, signal: AbortSignal.timeout(5_000),
  });
  assert.equal(response.status, status, `${method} ${path}: HTTP ${response.status}`);
  if (status === 204) return;
  if (response.headers.get('content-type')?.startsWith('image/')) {
    return Buffer.from(await response.arrayBuffer());
  }
  return response.json();
}

async function eventually(check) {
  for (let attempt = 0; attempt < 20; attempt++) {
    try {
      if (await check()) return;
    } catch (error) {
      if (attempt === 19) throw error;
    }
    await sleep(500);
  }
  assert.fail('O serviço não cumpriu a condição de prontidão.');
}

let token;
let id;
try {
  await eventually(async () => (await request('/health', 200)).status === 'ok');
  await eventually(() => Number(redis('PUBSUB', 'NUMSUB', 'vitrine:produtos').split('\n')[1]) >= 1);
  const health = await fetch(base + '/health');
  assert.match(health.headers.get('server') ?? '', /nginx/i);
  assert.ok((await request('/products', 200)).count > 0);
  console.log('OK Nginx encaminha health e catálogo com dados do SQLite');

  const login = (email, password, status = 200) =>
    request('/auth/login', status, {method: 'POST', body: {email, password}});
  await login('admin@vitrine.com', 'senha-incorreta', 401);
  const admin = await login('admin@vitrine.com', 'Admin@123');
  const user = await login('user@vitrine.com', 'User@123');
  assert.equal(admin.user.role, 'ADMIN');
  assert.equal(user.user.role, 'USER');
  token = admin.accessToken;
  assert.equal((await request('/auth/me', 200, {token})).user.id, admin.user.id);
  const newAccount = {
    name: 'Conta de verificação',
    email: `verificacao-${suffix}@example.test`,
    password: 'Teste@1234',
  };
  const register = status => request('/auth/register', status, {method: 'POST', body: newAccount});
  assert.equal((await register(201)).user.role, 'USER');
  await register(409);
  await request('/products', 401, {method: 'POST', body: input});
  await request('/products', 403, {method: 'POST', body: input, token: user.accessToken});
  console.log('OK cadastro, login, JWT, duplicidade de e-mail e autorização ADMIN');

  const created = await request('/products', 201, {method: 'POST', body: input, token});
  id = created.product.id;
  await request('/products', 409, {method: 'POST', body: input, token});
  const path = `/products/${id}`;
  const key = `vitrine:produto:${id}`;
  const filtered = await request(`/products?search=${suffix}`, 200);
  assert.equal(filtered.count, 1);
  assert.equal(filtered.products[0].id, id);
  assert.equal(redis('EXISTS', key), '0');
  assert.equal((await request(path, 200)).product.stock, 4);
  const ttl = Number(redis('TTL', key));
  assert.ok(ttl > 0 && ttl <= 60, `TTL inesperado: ${ttl}`);
  assert.equal((await request(path, 200)).product.stock, 4);
  await request(path, 200, {method: 'PUT', body: {stock: 9}, token});
  assert.equal(redis('EXISTS', key), '0');
  assert.equal((await request(path, 200)).product.stock, 9);
  const logs = compose('logs', '--no-color', 'api');
  assert.ok(logs.includes(`[cache] miss ${key}`));
  assert.ok(logs.includes(`[cache] hit ${key}`));
  const event = `"id":${id},"action":"atualizado"`;
  assert.ok(logs.split('\n').some(line => line.includes('[evento publicado]') && line.includes(event)));
  assert.ok(logs.split('\n').some(line => line.includes('[evento recebido]') && line.includes(event)));
  for (const line of logs.split('\n')) {
    if (line.includes(key) || line.includes(`"id":${id},`)) console.log(line);
  }
  console.log(`OK cache miss/hit, TTL de ${ttl} s, invalidação no PUT e Pub/Sub publicado/recebido (produto ${id})`);

  const image = new FormData();
  image.append('image', new Blob([png], {type: 'image/png'}), 'teste.png');
  const uploaded = await request(`${path}/image`, 200, {method: 'POST', body: image, token});
  const imagePath = uploaded.product.imageUrl;
  assert.equal(redis('EXISTS', key), '0');
  assert.equal((await request(path, 200)).product.imageUrl, imagePath);
  assert.deepEqual(await request(imagePath, 200), png);
  console.log('OK upload multipart, invalidação e download dos mesmos bytes pelo Nginx');

  if (checksResilience) {
    try {
      compose('stop', 'redis');
      await request(path, 200, {method: 'PUT', body: {stock: 11}, token});
      assert.equal((await request(path, 200)).product.stock, 11);
      const degraded = compose('logs', '--no-color', 'api').split('\n');
      const warning = degraded.find(line => line.includes('alteração gravada no SQLite') && line.includes(`id: ${id},`));
      assert.ok(warning);
      console.log(warning);
      console.log('OK leitura e atualização pelo SQLite com Redis parado');
    } finally {
      compose('start', 'redis');
    }
    await eventually(() => Number(redis('PUBSUB', 'NUMSUB', 'vitrine:produtos').split('\n')[1]) >= 1);
    await eventually(async () => {
      assert.equal((await request(path, 200)).product.stock, 11);
      return Number(redis('TTL', key)) > 0;
    });
    console.log('OK retorno automático do cache e da assinatura após iniciar o Redis');

    compose('up', '-d', '--no-deps', '--force-recreate', '--wait', 'api');
    await eventually(async () => (await request(path, 200)).product.stock === 11);
    assert.deepEqual(await request(imagePath, 200), png);
    console.log('OK produto editado e imagem persistem após recriar a API');
  }

  await request(path, 204, {method: 'DELETE', token});
  id = undefined;
  assert.equal(redis('EXISTS', key), '0');
  await request(path, 404);
  await request(imagePath, 404);
  console.log('OK exclusão remove produto, arquivo e chave de cache');
} finally {
  if (id !== undefined) {
    await fetch(`${base}/products/${id}`, {
      method: 'DELETE',
      headers: {Authorization: `Bearer ${token}`},
      signal: AbortSignal.timeout(5_000),
    }).catch(() => {});
  }
}
