// Types renvoyés par l'API
export type Category = "LAPTOP" | "CAMERA" | "AUDIO";
export interface Item { id: number; name: string; category: Category; available: boolean; }
export interface Loan { id: number; itemId: number; dueAt: string; returnedAt: string | null; item: Item; }
export interface Page<T> { data: T[]; total: number; page: number; limit: number; }

// Codes d'erreur de l'API -> messages clairs pour l'utilisateur
const MESSAGES: Record<string, string> = {
  LOAN_LIMIT: "Vous avez déjà 2 prêts en cours.",
  ITEM_UNAVAILABLE: "Cet objet est déjà emprunté.",
  UNAUTHORIZED: "Vous devez vous connecter.",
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

// Jeton JWT gardé dans le navigateur
export function getToken() {
  return localStorage.getItem("token");
}
export function setToken(token: string | null) {
  if (token) localStorage.setItem("token", token);
  else localStorage.removeItem("token");
}

// Appel générique à l'API (le proxy Vite envoie /api vers le port 3000)
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch("/api/v1" + path, {
    ...options,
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
}
