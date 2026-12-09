import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { Prisma } from "@prisma/client";
import { HttpError } from "../errors";
import { requireAuth, requireRole } from "../middleware/auth";
import { canBorrow, dueDate } from "../rules";

export const itemsRouter = Router();

const Category = z.enum(["LAPTOP", "CAMERA", "AUDIO"]);
const idSchema = z.coerce.number().int().positive();

const listSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  category: Category.optional(),
});

const createSchema = z.object({
  name: z.string().min(2),
  category: Category,
});

// GET /items : liste paginée, filtre par catégorie
itemsRouter.get("/", async (req, res) => {
  const { page, limit, category } = listSchema.parse(req.query);
  const where = category ? { category } : {};
  const [items, total] = await Promise.all([
    prisma.item.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { id: "asc" },
      include: { loans: { where: { returnedAt: null }, select: { id: true } } },
    }),
    prisma.item.count({ where }),
  ]);
  const data = items.map(({ loans, ...item }) => ({ ...item, available: loans.length === 0 }));
  res.json({ data, total, page, limit });
});

// GET /items/:id
itemsRouter.get("/:id", async (req, res) => {
  const id = idSchema.parse(req.params.id);
  const item = await prisma.item.findUnique({
    where: { id },
    include: { loans: { where: { returnedAt: null }, select: { id: true } } },
  });
  if (!item) throw new HttpError(404, "NOT_FOUND", "Objet introuvable");
  const { loans, ...rest } = item;
  res.json({ ...rest, available: loans.length === 0 });
});

// POST /items : réservé à l'ADMIN
itemsRouter.post("/", requireAuth, requireRole("ADMIN"), async (req, res) => {
  const body = createSchema.parse(req.body);
  const item = await prisma.item.create({ data: body });
  res.status(201).json(item);
});

// POST /items/:id/loans : emprunter, dans une transaction
itemsRouter.post("/:id/loans", requireAuth, async (req, res) => {
  const itemId = idSchema.parse(req.params.id);
  const userId = req.user!.id;

    const loan = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const item = await tx.item.findUnique({ where: { id: itemId } });
    if (!item) throw new HttpError(404, "NOT_FOUND", "Objet introuvable");

    // 1. l'objet doit être libre
    const active = await tx.loan.findFirst({ where: { itemId, returnedAt: null } });
    if (active) throw new HttpError(409, "ITEM_UNAVAILABLE", "Cet objet est déjà prêté");

    // 2. l'étudiant doit avoir moins de 2 prêts en cours
    const count = await tx.loan.count({ where: { userId, returnedAt: null } });
    if (!canBorrow(count)) {
      throw new HttpError(409, "LOAN_LIMIT", "Vous avez déjà 2 prêts en cours");
    }

    // 3. création du prêt (7 jours)
    return tx.loan.create({ data: { userId, itemId, dueAt: dueDate() } });
  });

  res.status(201).json(loan);
});