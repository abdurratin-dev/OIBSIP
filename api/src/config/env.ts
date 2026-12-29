import dotenv from "dotenv";

dotenv.config();

interface EnvConfig {
  PORT: number;
  NODE_ENV: "development" | "production" | "test";
  API_PRIFIX: string;
  MONGODB_URI: string;
}
const getEnv = (key: string): string => {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

const env: EnvConfig = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: (process.env.NODE_ENV as EnvConfig["NODE_ENV"]) || "development",
  API_PRIFIX: (process.env.API_PRIFIX as string) || "/api/v1",
  MONGODB_URI : getEnv('MONGODB_URI')
};
export default env;
