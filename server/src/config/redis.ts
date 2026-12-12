import { env } from "./env";

export const redisConfig = {
  enabled: Boolean(env.REDIS_URL),
  url: env.REDIS_URL,
};
