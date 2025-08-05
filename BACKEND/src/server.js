import connectDB from "./config/mongoose.js";
import express from "express";
import cors from "cors";
import UserRoute from "./routes/UserRoute.js";
import BlogRoute from "./routes/BlogRoute.js";
import dotenv from "dotenv";

dotenv.config();

connectDB();

const app = express();

app.use(express.json());
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

// Mount routes at root level since they already have /api prefix
app.use('/', UserRoute);
app.use('/api', BlogRoute);




app.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});