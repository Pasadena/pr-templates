/**
 * Server configuration
 */
export interface ServerConfig {
  port: number;
  name: string;
  logLevel: "debug" | "info" | "warn" | "error";
}

// Default configuration values
export const defaultConfig: ServerConfig = {
  port: process.env.PORT ? parseInt(process.env.PORT, 10) : 3000,
  name: process.env.SERVER_NAME || "pr-agent-server",
  logLevel: (process.env.LOG_LEVEL as ServerConfig["logLevel"]) || "info",
};

/**
 * Get the server configuration, merging environment variables with defaults
 */
export function getConfig(): ServerConfig {
  return {
    ...defaultConfig,
  };
}
