import "dotenv/config";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { app } from "../src/app";
import { prisma } from "../src/db";

let token1 = "";
let token2 = "";
let itemId = 0;
let loanId = 0;

async function login(email: string, password: string) {
  const res = await request(app).post("/api/v1/auth/login").send({ email, password });
  return res.body.accessToken as string;
}

beforeAll(async () => {
  await prisma.loan.deleteMany(); // on repart d'une base sans prêt
  token1 = await login("etudiant1@campus.ma", "etud123");
  token2 = await login("etudiant2@campus.ma", "etud123");
  const item = await prisma.item.findFirstOrThrow();
  itemId = item.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("Emprunts et retours (Supertest)", () => {
  it("un emprunt réussi renvoie 201", async () => {
    const res = await request(app)
      .post(`/api/v1/items/${itemId}/loans`)
      .set("Authorization", `Bearer ${token1}`);
    expect(res.status).toBe(201);
    loanId = res.body.id;
  });

  it("emprunter un objet déjà prêté renvoie 409 ITEM_UNAVAILABLE", async () => {
    const res = await request(app)
      .post(`/api/v1/items/${itemId}/loans`)
      .set("Authorization", `Bearer ${token2}`);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("ITEM_UNAVAILABLE");
  });

  it("le retour par un autre étudiant renvoie 403", async () => {
    const res = await request(app)
      .post(`/api/v1/loans/${loanId}/return`)
      .set("Authorization", `Bearer ${token2}`);
    expect(res.status).toBe(403);
  });
});