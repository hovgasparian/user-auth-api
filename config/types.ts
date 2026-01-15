export interface DatabaseConfig {
  username: string;
  password: string;
  database: string;
  host: string;
  dialect: 'postgres';
  port: number;
}

export interface Config {
  development: DatabaseConfig;
  test: DatabaseConfig;
  production: DatabaseConfig;
}