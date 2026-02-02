import express from "express";
import dotenv from "dotenv";
import morgan from "morgan";
import cors from "cors";

import {
  registerUser,
  loginUser,
  getUser
} from "./controllers/users.js";

import { authMiddleware } from "./middlewares/auth.js";

dotenv.config();

const app = express();

app.use(cors({
  origin: "http://localhost:5173", // Reemplaza con el origen de tu frontend
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Middlewares globales
app.use(express.json());
app.use(morgan("dev"));

// Rutas
app.post("/usuarios", registerUser);
app.post("/login", loginUser);
app.get("/usuarios", authMiddleware, getUser);

// Manejo de errores
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor" });
});

app.listen(process.env.PORT, () => {
  console.log("Servidor en puerto", process.env.PORT);
});