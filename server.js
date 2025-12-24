import { app } from "./app.js";
import connectDB from "./Utils/db.js";
import { sequelize } from "./Utils/db.js";

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  await connectDB();
  await sequelize.sync({ alter: true });

  app.listen(PORT, () => {
    console.log(` Server running on port ${PORT}`);
  });
};

startServer();
