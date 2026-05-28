import cors from "cors";
import express from "express";
import authRoutes from "./routes/auth.js";
import categoryRoutes from "./routes/categories.js";
import transactionRoutes from "./routes/transactions.js";
import "./database.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_request, response) => {
  response.json({ ok: true, name: "gestao-financeira-api" });
});

app.use("/auth", authRoutes);
app.use("/categories", categoryRoutes);
app.use("/transactions", transactionRoutes);

app.use((_request, response) => {
  response.status(404).json({ error: "Rota nao encontrada" });
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ error: "Erro interno do servidor" });
});

export default app;
