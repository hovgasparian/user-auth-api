import { Sequelize } from "sequelize";
import { NODE_ENV } from "../utils/constants.js";
import config from "./config.cjs";

const env =
  (NODE_ENV as "development" | "test" | "production") || "development";
const dbConfig = config[env];

export const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: false,
  }
);

export default sequelize;
