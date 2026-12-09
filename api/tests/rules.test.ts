import { describe, expect, it } from "vitest";
import { canBorrow } from "../src/rules";

describe("Règle : 2 prêts en cours au plus", () => {
  it("autorise un emprunt avec 0 ou 1 prêt en cours", () => {
    expect(canBorrow(0)).toBe(true);
    expect(canBorrow(1)).toBe(true);
  });

  it("refuse un emprunt avec 2 prêts en cours", () => {
    expect(canBorrow(2)).toBe(false);
  });
});