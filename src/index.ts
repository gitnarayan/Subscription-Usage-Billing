import express from "express";
import dotenv from "dotenv";
import usageRoutes from "./routes/usage";
import userRoutes from "./routes/users";

dotenv.config();

const app = express();
app.use(express.json());

app.use("/api", usageRoutes);
app.use("/api/users", userRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
