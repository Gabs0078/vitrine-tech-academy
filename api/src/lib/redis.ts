import {createClient} from 'redis';

const CHANNEL = 'vitrine:produtos';
const TTL_SECONDS = 60;

const client = process.env.REDIS_URL
  ? createClient({
      url: process.env.REDIS_URL,
      socket: {connectTimeout: 1500},
      disableOfflineQueue: true,
      commandOptions: {timeout: 500, rejectInFlight: true},
    })
  : null;
const subscriber = client?.duplicate({
  disableOfflineQueue: false,
  commandOptions: {},
});

client?.on('error', error => console.warn('[redis] cache:', error.message));
subscriber?.on('error', error => console.warn('[redis] assinante:', error.message));
client?.on('ready', () => console.log('[redis] cache conectado'));
subscriber?.on('ready', () => console.log('[redis] assinante conectado'));

export async function startRedis() {
  if (!client || !subscriber) return;

  await Promise.all([
    client.connect(),
    subscriber.connect().then(async () => {
      await subscriber.subscribe(CHANNEL, message => {
        console.log('[evento recebido]', message);
      });
      console.log('[redis] inscrito em', CHANNEL);
    }),
  ]).catch(error => console.warn('[redis] inicialização:', error.message));
}

function productKey(id: number) {
  return `vitrine:produto:${id}`;
}

export async function getCachedProduct<T>(id: number): Promise<T | null> {
  if (!client?.isReady) return null;

  try {
    const key = productKey(id);
    const value = await client.get(key);
    console.log(`[cache] ${value ? 'hit' : 'miss'} ${key}`);
    return value ? JSON.parse(value) as T : null;
  } catch (error) {
    console.warn('[cache] leitura falhou:', error);
    return null;
  }
}

export async function cacheProduct(id: number, product: object) {
  if (!client?.isReady) return;

  try {
    await client.set(productKey(id), JSON.stringify(product), {
      expiration: {type: 'EX', value: TTL_SECONDS},
    });
  } catch (error) {
    console.warn('[cache] gravação falhou:', error);
  }
}

export async function productChanged(id: number, action: string) {
  if (!client?.isReady) {
    if (client) console.warn('[redis] indisponível; alteração gravada no SQLite', {id, action});
    return;
  }

  try {
    await client.del(productKey(id));
    console.log('[cache] invalidado', productKey(id));
    const message = JSON.stringify({id, action, timestamp: new Date().toISOString()});
    const subscribers = await client.publish(CHANNEL, message);
    console.log('[evento publicado]', message, '| assinantes:', subscribers);
  } catch (error) {
    console.warn('[redis] invalidação/publicação falhou:', error);
  }
}
