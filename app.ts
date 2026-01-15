import express from "express";
import cors from "cors";
import helmet from "helmet";
import sequelize from "./config/database";
import { PORT } from "./utils/constants";
import router from "./src/routes/index";

const app = express();
const port = PORT || 5000;

app.use(cors());
app.use(helmet());

app.use(express.json());
app.use("/api", router);

const initializeDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log("Database connection established successfully.");

    await sequelize.sync({ alter: true });
    console.log("Database synchronized.");
  } catch (error) {
    console.error("Database initialization failed:", error);
    process.exit(1);
  }
};

const startServer = async () => {
  try {
    await initializeDatabase();

    app.listen(port, () => {
      console.log(`Server is running at http://localhost:${port}`);
    });
  } catch (error) {
    console.error("Error starting server:", error);
    process.exit(1);
  }
};

process.on("SIGTERM", async () => {
  console.log("SIGTERM received. Closing server...");
  await sequelize.close();
  process.exit(0);
});

process.on("SIGINT", async () => {
  console.log("SIGINT received. Closing server...");
  await sequelize.close();
  process.exit(0);
});

startServer();

export default app;
