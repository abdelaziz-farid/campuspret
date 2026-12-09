import { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { HttpError } from "../errors";

export interface AuthUser {
  id: number;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return next(new HttpError(401, "UNAUTHORIZED", "Jeton manquant"));
  }
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET!) as jwt.JwtPayload;
    req.user = { id: Number(payload.sub), role: String(payload.role) };
    next();
  } catch {
    next(new HttpError(401, "UNAUTHORIZED", "Jeton invalide ou expiré"));
  }
};

export const requireRole =
  (role: string): RequestHandler =>
  (req, _res, next) => {
    if (req.user?.role !== role) {
      return next(new HttpError(403, "FORBIDDEN", "Accès réservé au rôle " + role));
    }
    next();
  };