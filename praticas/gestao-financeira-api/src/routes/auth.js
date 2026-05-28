import { Router } from "express";
import { db, mapUser } from "../database.js";
import { loginSchema, validateBody } from "../validators.js";

const router = Router();

router.post("/login", validateBody(loginSchema), (request, response) => {
  const { email, password } = request.body;

  const user = db
    .prepare("SELECT id, name, email, password FROM users WHERE email = ?")
    .get(email);

  if (!user || user.password !== password) {
    return response.status(401).json({ error: "Credenciais invalidas" });
  }

  return response.json({
    token: "demo-token",
    user: mapUser(user),
  });
});

export default router;
