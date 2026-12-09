import { StyleSheet } from "react-native";

export const s = StyleSheet.create({
  page: { flex: 1, padding: 16, backgroundColor: "#ffffff" },
  carte: { flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderColor: "#cccccc", borderRadius: 8, padding: 12, marginBottom: 10 },
  nom: { fontSize: 16, fontWeight: "700", color: "#1a1a1a" },
  texte: { color: "#1a1a1a" },
  dispo: { color: "#1b5e20", fontWeight: "600" },
  indispo: { color: "#b00020", fontWeight: "600" },
  bouton: { backgroundColor: "#1e3a5f", paddingVertical: 10, paddingHorizontal: 14, borderRadius: 6, marginTop: 8, alignItems: "center" },
  boutonTexte: { color: "#ffffff", fontWeight: "700" },
  message: { padding: 10, borderRadius: 6, borderWidth: 1, marginBottom: 10, fontWeight: "600" },
  erreur: { backgroundColor: "#fdecea", color: "#8a1c1c", borderColor: "#b00020" },
  succes: { backgroundColor: "#e8f5e9", color: "#1b5e20", borderColor: "#1b5e20" },
  horsLigne: { backgroundColor: "#fff3cd", color: "#664d03", padding: 10, borderRadius: 6, marginBottom: 10, fontWeight: "700", textAlign: "center" },
  label: { fontWeight: "700", marginTop: 12, marginBottom: 4, color: "#1a1a1a" },
  champ: { borderWidth: 1, borderColor: "#555555", borderRadius: 6, padding: 10, fontSize: 16, color: "#1a1a1a" },
});