import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { query } from "../db/postgres.js";
import { signToken } from "../utils/jwt.js";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2).optional()
});

type UserRow = { id: string; email: string; password_hash: string };

export async function register(req: Request, res: Response): Promise<void> {
  const data = registerSchema.parse(req.body);

  const existing = await query<UserRow>("SELECT id, email, password_hash FROM users WHERE email = $1 LIMIT 1", [
    data.email
  ]);

  if (existing.length > 0) {
    res.status(409).json({ error: "Email já cadastrado" });
    return;
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const created = await query<{ id: string }>(
    `INSERT INTO users (email, password_hash, name)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [data.email, passwordHash, data.name ?? null]
  );

  res.status(201).json({ token: signToken(created[0].id) });
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export async function login(req: Request, res: Response): Promise<void> {
  const data = loginSchema.parse(req.body);
  const users = await query<UserRow>("SELECT id, email, password_hash FROM users WHERE email = $1 LIMIT 1", [
    data.email
  ]);

  const user = users[0];
  if (!user) {
    res.status(401).json({ error: "Credenciais inválidas" });
    return;
  }

  const validPassword = await bcrypt.compare(data.password, user.password_hash);
  if (!validPassword) {
    res.status(401).json({ error: "Credenciais inválidas" });
    return;
  }

  res.json({ token: signToken(user.id) });
}
