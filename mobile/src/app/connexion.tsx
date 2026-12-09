import { useCallback, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { api, getToken, setToken } from "../api";
import { s } from "../styles";

export default function Connexion() {
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [connecte, setConnecte] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  useFocusEffect(useCallback(() => { getToken().then((t) => setConnecte(!!t)); }, []));

  async function seConnecter() {
    setErreur(null);
    try {
      const data = await api<{ accessToken: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      await setToken(data.accessToken); // jeton gardé dans SecureStore
      qc.clear();
      setConnecte(true);
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Erreur");
    }
  }

  async function seDeconnecter() {
    await setToken(null);
    qc.clear();
    setConnecte(false);
  }

  if (connecte) {
    return (
      <View style={s.page}>
        <Text style={s.nom}>Vous êtes connecté.</Text>
        <Pressable style={s.bouton} onPress={seDeconnecter} accessibilityRole="button">
          <Text style={s.boutonTexte}>Se déconnecter</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={s.page}>
      <Text style={s.label}>Email</Text>
      <TextInput style={s.champ} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" accessibilityLabel="Email" />
      <Text style={s.label}>Mot de passe</Text>
      <TextInput style={s.champ} value={password} onChangeText={setPassword} secureTextEntry accessibilityLabel="Mot de passe" />
      <Pressable style={s.bouton} onPress={seConnecter} accessibilityRole="button">
        <Text style={s.boutonTexte}>Se connecter</Text>
      </Pressable>
      {erreur && <Text style={[s.message, s.erreur]}>{erreur}</Text>}
    </View>
  );
}