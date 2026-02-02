import { pool } from "../db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// REGISTRO
export const registerUser = async (req, res) => {
  try {
    const { email, password, rol, lenguage } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Faltan datos" });
    }

    // Encriptar password
    const hash = await bcrypt.hash(password, 10);

    const query = `
      INSERT INTO usuarios (email, password, rol, lenguage)
      VALUES ($1,$2,$3,$4)
      RETURNING *
    `;

    const values = [email, hash, rol, lenguage];

    const result = await pool.query(query, values);

    res.status(201).json(result.rows[0]);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// LOGIN
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const query = "SELECT * FROM usuarios WHERE email = $1";

    const result = await pool.query(query, [email]);

    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Usuario no existe" });
    }

    const user = result.rows[0];

    // Comparar password
    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      return res.status(401).json({ error: "Password incorrecta" });
    }

    // Crear token
    const token = jwt.sign(
      { email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({ token });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// OBTENER USUARIO
export const getUser = async (req, res) => {
  try {
    const email = req.user.email;

    const query = "SELECT id,email,rol,lenguage FROM usuarios WHERE email=$1";

    const result = await pool.query(query, [email]);

    res.json(result.rows[0]);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};