import { useState } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";
import type { Item, Loan, Page } from "../api/client";
import { s } from "../styles";

export default function Objets() {
  const qc = useQueryClient();
  const [message, setMessage] = useState<{ texte: string; erreur: boolean } | null>(null);
  const objets = useQuery({ queryKey: ["items"], queryFn: () => api<Page<Item>>("/items") });
  const emprunt = useMutation({
    mutationFn: (id: number) => api<Loan>(`/items/${id}/loans`, { method: "POST" }),
    onSuccess: () => {
      setMessage({ texte: "Emprunt enregistré (7 jours).", erreur: false });
      qc.invalidateQueries({ queryKey: ["items"] });
      qc.invalidateQueries({ queryKey: ["loans"] });
    },
    onError: (e) => setMessage({ texte: e.message, erreur: true }),
  });

  return (
    <View style={s.page}>
      {message && <Text style={[s.message, message.erreur ? s.erreur : s.succes]}>{message.texte}</Text>}
      {objets.isLoading && <Text style={s.texte}>Chargement…</Text>}
      {objets.error && <Text style={[s.message, s.erreur]}>{objets.error.message}</Text>}
      <FlatList
        data={objets.data?.data ?? []}
        keyExtractor={(i) => String(i.id)}
        refreshing={objets.isFetching}
        onRefresh={() => objets.refetch()}
        renderItem={({ item }) => (
          <View style={s.carte}>
            <View style={{ flex: 1 }}>
              <Text style={s.nom}>{item.name}</Text>
              <Text style={s.texte}>
                {item.category} ·{" "}
                <Text style={item.available ? s.dispo : s.indispo}>{item.available ? "Disponible" : "Emprunté"}</Text>
              </Text>
            </View>
            {item.available && (
              <Pressable style={s.bouton} onPress={() => emprunt.mutate(item.id)} accessibilityRole="button">
                <Text style={s.boutonTexte}>Emprunter</Text>
              </Pressable>
            )}
          </View>
        )}
      />
    </View>
  );
}