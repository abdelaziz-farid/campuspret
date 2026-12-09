import { useState } from "react";
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, getToken, setToken } from "./api";
import type { Category, Item, Loan, Page } from "./api";

// Affiche un message d'erreur clair (lu aussi par les lecteurs d'écran)
function Message({ error }: { error: unknown }) {
  if (!error) return null;
  return <p role="alert" className="erreur">{error instanceof Error ? error.message : "Erreur"}</p>;
}

function dateFr(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR");
}

// ---------- Page Connexion ----------
function Connexion() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const qc = useQueryClient();
  const login = useMutation({
    mutationFn: () =>
      api<{ accessToken: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    onSuccess: (data) => {
      setToken(data.accessToken);
      qc.clear();
      navigate("/");
    },
  });

  return (
    <section>
      <h1>Connexion</h1>
      <form onSubmit={(e) => { e.preventDefault(); login.mutate(); }}>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label htmlFor="password">Mot de passe</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" disabled={login.isPending}>Se connecter</button>
      </form>
      <Message error={login.error} />
    </section>
  );
}

// ---------- Page Objets (liste + filtre) ----------
function Objets() {
  const [category, setCategory] = useState<"" | Category>("");
  const objets = useQuery({
    queryKey: ["items", category],
    queryFn: () => api<Page<Item>>("/items" + (category ? `?category=${category}` : "")),
  });

  return (
    <section>
      <h1>Objets à emprunter</h1>
      <label htmlFor="categorie">Catégorie</label>
      <select id="categorie" value={category} onChange={(e) => setCategory(e.target.value as "" | Category)}>
        <option value="">Toutes</option>
        <option value="LAPTOP">Ordinateurs (LAPTOP)</option>
        <option value="CAMERA">Caméras (CAMERA)</option>
        <option value="AUDIO">Audio (AUDIO)</option>
      </select>

      {objets.isLoading && <p>Chargement…</p>}
      <Message error={objets.error} />

      <ul className="liste">
        {objets.data?.data.map((item) => (
          <li key={item.id}>
            <Link to={`/objets/${item.id}`}>{item.name}</Link>
            <span>{item.category}</span>
            <span className={item.available ? "dispo" : "indispo"}>
              {item.available ? "Disponible" : "Emprunté"}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------- Page Détail (bouton Emprunter) ----------
function Detail() {
  const { id } = useParams();
  const qc = useQueryClient();
  const objet = useQuery({ queryKey: ["item", id], queryFn: () => api<Item>(`/items/${id}`) });
  const emprunt = useMutation({
    mutationFn: () => api<Loan>(`/items/${id}/loans`, { method: "POST" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["items"] });
      qc.invalidateQueries({ queryKey: ["loans"] });
    },
  });

  if (objet.isLoading) return <p>Chargement…</p>;
  if (objet.error) return <Message error={objet.error} />;
  const item = objet.data!;

  return (
    <section>
      <h1>{item.name}</h1>
      <p>Catégorie : {item.category}</p>
      <button onClick={() => emprunt.mutate()} disabled={emprunt.isPending}>Emprunter cet objet</button>
      {emprunt.isSuccess && (
        <p role="status" className="succes">
          Emprunt enregistré. À rendre avant le {dateFr(emprunt.data.dueAt)}.
        </p>
      )}
      <Message error={emprunt.error} />
      <p><Link to="/">← Retour à la liste</Link></p>
    </section>
  );
}

// ---------- Page Mes prêts (bouton Rendre) ----------
function MesPrets() {
  const qc = useQueryClient();
  const prets = useQuery({ queryKey: ["loans"], queryFn: () => api<Loan[]>("/me/loans") });
  const retour = useMutation({
    mutationFn: (loanId: number) => api<Loan>(`/loans/${loanId}/return`, { method: "POST" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["loans"] });
      qc.invalidateQueries({ queryKey: ["items"] });
    },
  });
  const enCours = (prets.data ?? []).filter((l) => !l.returnedAt);

  return (
    <section>
      <h1>Mes prêts en cours</h1>
      {prets.isLoading && <p>Chargement…</p>}
      <Message error={prets.error} />
      {prets.data && enCours.length === 0 && <p>Aucun prêt en cours.</p>}
      <ul className="liste">
        {enCours.map((l) => (
          <li key={l.id}>
            <span><strong>{l.item.name}</strong> — à rendre avant le {dateFr(l.dueAt)}</span>
            <button onClick={() => retour.mutate(l.id)} disabled={retour.isPending} aria-label={`Rendre ${l.item.name}`}>
              Rendre
            </button>
          </li>
        ))}
      </ul>
      <Message error={retour.error} />
    </section>
  );
}

// ---------- Squelette du site ----------
export default function App() {
  useLocation(); // met à jour le menu quand on change de page
  const navigate = useNavigate();
  const qc = useQueryClient();
  const connecte = !!getToken();

  function deconnexion() {
    setToken(null);
    qc.clear();
    navigate("/connexion");
  }

  return (
    <>
      <header>
        <nav aria-label="Navigation principale">
          <NavLink to="/" end>Objets</NavLink>
          <NavLink to="/mes-prets">Mes prêts</NavLink>
          {connecte ? (
            <button onClick={deconnexion}>Déconnexion</button>
          ) : (
            <NavLink to="/connexion">Connexion</NavLink>
          )}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Objets />} />
          <Route path="/objets/:id" element={<Detail />} />
          <Route path="/mes-prets" element={<MesPrets />} />
          <Route path="/connexion" element={<Connexion />} />
        </Routes>
      </main>
    </>
  );
}