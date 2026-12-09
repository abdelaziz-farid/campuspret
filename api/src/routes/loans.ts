import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { HttpError } from "../errors";
import { requireAuth } from "../middleware/auth";

export const loansRouter = Router();
const idSchema = z.coerce.number().int().positive();

// GET /me/loans
loansRouter.get("/me/loans", requireAuth, async (req, res) => {
  const loans = await prisma.loan.findMany({
    where: { userId: req.user!.id },
    include: { item: true },
    orderBy: { createdAt: "desc" },
  });
  res.json(loans);
});

// POST /loans/:id/return : seul l'emprunteur
loansRouter.post("/loans/:id/return", requireAuth, async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const loan = await prisma.loan.findUnique({ where: { id } });
  if (!loan) throw new HttpError(404, "NOT_FOUND", "Prêt introuvable");
  if (loan.userId !== req.user!.id) {
    throw new HttpError(403, "FORBIDDEN", "Seul l'emprunteur peut rendre cet objet");
  }
  if (loan.returnedAt) throw new HttpError(409, "ALREADY_RETURNED", "Objet déjà rendu");

  const updated = await prisma.loan.update({ where: { id }, data: { returnedAt: new Date() } });
  res.json(updated);
});