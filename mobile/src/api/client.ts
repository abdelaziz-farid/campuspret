import { deleteToken, getToken, saveToken } from "../storage/token";
import { clearCache, readCache, saveCache } from "../storage/cache";

export { getToken };

// Adresse de l'API, lue dans le fichier .env
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://10.0.2.2:3000/api/v1";

export type Category = "LAPTOP" | "CAMERA" | "AUDIO";
export interface Item { id: number; name: string; category: Category; available: boolean; }
export interface Loan { id: number; itemId: number; dueAt: string; returnedAt: string | null; item: Item; }
export interface Page<T> { data: T[]; total: number; page: number; limit: number; }

const MESSAGES: Record<string, string> = {
  LOAN_LIMIT: "Vous avez déjà 2 prêts en cours.",
  ITEM_UNAVAILABLE: "Cet objet est déjà emprunté.",
  UNAUTHORIZED: "Connectez-vous dans l'onglet Compte.",
  FORBIDDEN: "Vous n'avez pas le droit de faire cette action.",
  INVALID_CREDENTIALS: "Email ou mot de passe incorrect.",
  NOT_FOUND: "Objet introuvable.",
  ALREADY_RETURNED: "Cet objet a déjà été rendu.",
  VALIDATION_ERROR: "Les informations saisies ne sont pas valides.",
};

export class ApiError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

const CACHE_KEY = "cache_mes_prets";

// Connexion / déconnexion : le jeton va dans SecureStore (src/storage/token.ts)
export async function setToken(token: string | null) {
  if (token) {
    await saveToken(token);
  } else {
    await deleteToken();
    await clearCache(CACHE_KEY);
  }
}

// Appel générique (abandon après 5 s sans réponse)
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const controle = new AbortController();
  const minuteur = setTimeout(() => controle.abort(), 5000);
  try {
    const res = await fetch(API_URL + path, {
      ...options,
      signal: controle.signal,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      const code = body?.error?.code ?? "ERREUR";
      throw new ApiError(code, MESSAGES[code] ?? body?.error?.message ?? "Une erreur est survenue.");
    }
    return body as T;
  } finally {
    clearTimeout(minuteur);
  }
}

// « Mes prêts » avec cache hors ligne (src/storage/cache.ts)
export async function fetchMesPrets(): Promise<{ loans: Loan[]; offline: boolean }> {
  try {
    const loans = await api<Loan[]>("/me/loans");
    await saveCache(CACHE_KEY, loans);
    return { loans, offline: false };
  } catch (e) {
    if (e instanceof ApiError) throw e; // vraie erreur de l'API (ex. 401)
    const cache = await readCache<Loan[]>(CACHE_KEY);
    if (cache) return { loans: cache, offline: true };
    throw new ApiError("OFFLINE", "Pas de connexion et aucune donnée en cache.");
  }
}