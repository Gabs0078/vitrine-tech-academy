import {createClient} from 'redis';

const url = process.env.REDIS_URL;
const client = url ? createClient({url, socket: {connectTimeout: 1500, reconnectStrategy: false}}) : null;
const subscriber = url ? createClient({url, socket: {connectTimeout: 1500, reconnectStrategy: false}}) : null;
for (const connection of [client, subscriber]) {
  connection?.on('error', error => console.error('[redis] erro:', error.message));
}

async function connect() {
  if (!client) return false;
  if (client.isOpen) return true;
  try { await client.connect(); return true; }
  catch { return false; }
}

export async function startEvents() {
  if (!subscriber) return;
  try {
    await subscriber.connect();
    await subscriber.subscribe('vitrine:produtos', message => {
      console.log('[evento recebido]', message);
    });
    console.log('[redis] inscrito em vitrine:produtos');
  } catch (error) { console.error('[redis] subscriber indisponível', error); }
}

export async function getCachedProduct(id: number) {
  try {
    if (!await connect() || !client) return null;
    const value = await client.get(`produto:${id}`);
    console.log(`[cache] ${value ? 'hit' : 'miss'} produto:${id}`);
    return value ? JSON.parse(value) as Record<string, unknown> : null;
  } catch (error) { console.error('[cache] leitura falhou', error); return null; }
}

export async function cacheProduct(id: number, product: object) {
  try {
    if (await connect() && client) await client.set(`produto:${id}`, JSON.stringify(product), {EX: 60});
  } catch (error) { console.error('[cache] gravação falhou', error); }
}

export async function productChanged(id: number, action: string) {
  try {
    if (!await connect() || !client) return;
    await client.del(`produto:${id}`);
    const message = JSON.stringify({id, action, timestamp: new Date().toISOString()});
    await client.publish('vitrine:produtos', message);
    console.log('[evento publicado]', message, '| cache invalidado');
  } catch (error) { console.error('[redis] invalidação/publicação falhou', error); }
}
