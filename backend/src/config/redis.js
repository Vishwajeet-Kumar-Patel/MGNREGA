const redis = require('redis');

let redisClient;

async function initRedis() {
  try {
    redisClient = redis.createClient({
      url: process.env.REDIS_URL,
      socket: {
        connectTimeout: 5000,
        reconnectStrategy: false, // Don't keep retrying
      },
    });

    redisClient.on('error', (err) => {
      // Silently ignore errors if Redis is not available
      if (err.code !== 'ECONNREFUSED') {
        console.error('Redis Client Error', err.message);
      }
    });

    redisClient.on('connect', () => {
      console.log('✅ Connected to Redis');
    });

    await redisClient.connect();
    return redisClient;
  } catch (error) {
    console.log('⚠️  Redis not available - running without cache');
    // Return null to allow the app to work without Redis
    return null;
  }
}

async function getCache(key) {
  if (!redisClient) return null;
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Redis GET error:', error);
    return null;
  }
}

async function setCache(key, value, ttl = 3600) {
  if (!redisClient) return false;
  try {
    await redisClient.setEx(key, ttl, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error('Redis SET error:', error);
    return false;
  }
}

async function deleteCache(key) {
  if (!redisClient) return false;
  try {
    await redisClient.del(key);
    return true;
  } catch (error) {
    console.error('Redis DEL error:', error);
    return false;
  }
}

module.exports = {
  initRedis,
  getCache,
  setCache,
  deleteCache,
  getClient: () => redisClient,
};
