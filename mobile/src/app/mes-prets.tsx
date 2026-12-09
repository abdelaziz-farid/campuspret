import { useCallback } from "react";
import { FlatList, Pressable, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, fetchMesPrets } from "../api";
import type { Loan } from "../api";
import { s } from "../styles";

export default function MesPrets() {
  const qc = useQueryClient();
  const prets = useQuery({ queryKey: ["loans"], queryFn: fetchMesPrets });
  const { refetch } = prets;

  // Recharge la liste à chaque fois qu'on ouvre l'onglet
  useFocusEffect(useCallback(() => { refetch(); }, [refetch]));

  const retour = useMutation({
    mutationFn: (id: number) => api<Loan>(`/loans/${id}/return`, { method: "POST" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["loans"] });
      qc.invalidateQueries({ queryKey: ["items"] });
    },
  });
  const horsLigne = prets.data?.offline ?? false;
  const enCours = (prets.data?.loans ?? []).filter((l) => !l.returnedAt);

  return (
    <View style={s.page}>
      {horsLigne && <Text style={s.horsLigne}>Hors ligne — dernières données connues</Text>}
      {prets.error && <Text style={[s.message, s.erreur]}>{prets.error.message}</Text>}
      {retour.error && <Text style={[s.message, s.erreur]}>{retour.error.message}</Text>}
      <FlatList
        data={enCours}
        keyExtractor={(l) => String(l.id)}
        refreshing={prets.isFetching}
        onRefresh={() => refetch()}
        ListEmptyComponent={prets.data ? <Text style={s.texte}>Aucun prêt en cours.</Text> : undefined}
        renderItem={({ item }) => (
          <View style={s.carte}>
            <View style={{ flex: 1 }}>
              <Text style={s.nom}>{item.item.name}</Text>
              <Text style={s.texte}>À rendre avant le {new Date(item.dueAt).toLocaleDateString("fr-FR")}</Text>
            </View>
            {!horsLigne && (
              <Pressable style={s.bouton} onPress={() => retour.mutate(item.id)} accessibilityRole="button">
                <Text style={s.boutonTexte}>Rendre</Text>
              </Pressable>
            )}
          </View>
        )}
      />
    </View>
  );
}