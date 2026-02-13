import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { tokensRouter } from "./routes/tokens";
import { nftsRouter } from "./routes/nfts";
import { usersRouter } from "./routes/users";
import { statsRouter } from "./routes/stats";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/tokens", tokensRouter);
app.use("/api/nfts", nftsRouter);
app.use("/api/users", usersRouter);
app.use("/api/stats", statsRouter);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}`);
});

export default app;
