import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "../utils/jwt.js";

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ error: "Token ausente" });
    return;
  }

  const token = authHeader.replace("Bearer ", "").trim();

  try {
    req.userId = verifyToken(token);
    next();
  } catch {
    res.status(401).json({ error: "Token inválido" });
  }
}
