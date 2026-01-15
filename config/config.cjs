require("dotenv").config();

module.exports = {
  development: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    dialect: process.env.DB_DIALECT,
    port: Number(process.env.DB_PORT),
  },

  test: {
    username: "postgres",
    password: "password",
    database: "user_service_test",
    host: "localhost",
    dialect: "postgres",
    port: 5432,
  },

  production: {
    username: "postgres",
    password: "password",
    database: "user_service_prod",
    host: "localhost",
    dialect: "postgres",
    port: 5432,
  },
};
