import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { C, useApp } from "../context/AppContext";

export default function RegisterScreen() {
  const { dispatch } = useApp();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  function handleRegister() {
    if (!name.trim() || !email.trim() || password.length < 8) return;
    dispatch({ type: "SET_USERNAME", payload: name.trim() });
    dispatch({ type: "SET_LOGGED_IN", payload: true });
    router.replace("/(tabs)");
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

        <View style={styles.topDecor} />

        <View style={styles.card}>
          <Text style={styles.title}>Criar sua conta</Text>
          <Text style={styles.subtitle}>Comece a gerenciar sua produção hoje mesmo.</Text>

          <Text style={styles.label}>Nome Completo</Text>
          <View style={styles.inputRow}>
            <Ionicons name="person-outline" size={18} color={C.textSub} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Como devemos te chamar?"
              placeholderTextColor={C.textSub}
              value={name}
              onChangeText={setName}
            />
          </View>

          <Text style={styles.label}>E-mail Profissional</Text>
          <View style={styles.inputRow}>
            <Ionicons name="mail-outline" size={18} color={C.textSub} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="exemplo@confeitaria.com"
              placeholderTextColor={C.textSub}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <Text style={styles.label}>Senha</Text>
          <View style={styles.inputRow}>
            <Ionicons name="lock-closed-outline" size={18} color={C.textSub} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Mínimo 8 caracteres"
              placeholderTextColor={C.textSub}
              secureTextEntry={!showPass}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setShowPass(v => !v)} style={styles.eyeBtn}>
              <Ionicons name={showPass ? "eye-outline" : "eye-off-outline"} size={18} color={C.textSub} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.mainBtn} onPress={handleRegister}>
            <Text style={styles.mainBtnText}>Criar Conta  →</Text>
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>OU CONTINUE COM</Text>
            <View style={styles.divider} />
          </View>

          <View style={styles.socialRow}>
            <TouchableOpacity style={styles.socialBtn}>
              <Ionicons name="logo-google" size={18} color={C.text} />
              <Text style={styles.socialBtnText}>Google</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialBtn}>
              <Ionicons name="key-outline" size={18} color={C.text} />
              <Text style={styles.socialBtnText}>SSO</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.switchText}>Já possui uma conta? </Text>
            <TouchableOpacity onPress={() => router.push("/login")}>
              <Text style={styles.switchLink}>Entrar agora</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.footer}>© 2024 Confeitaria Pro. Todos os direitos reservados.{"\n"}TimTim é uma marca registrada.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 32 },
  topDecor: { height: 60 },
  card: { backgroundColor: C.card, borderRadius: 24, padding: 28, shadowColor: C.shadow, shadowOpacity: 0.1, shadowRadius: 20, elevation: 4 },
  title: { fontSize: 26, fontWeight: "800", color: C.text, marginBottom: 6 },
  subtitle: { fontSize: 14, color: C.textSub, marginBottom: 28, lineHeight: 20 },
  label: { fontSize: 13, fontWeight: "700", color: C.text, marginBottom: 8 },
  inputRow: { flexDirection: "row", alignItems: "center", backgroundColor: C.bg, borderRadius: 12, borderWidth: 1.5, borderColor: C.border, marginBottom: 18, paddingHorizontal: 14 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 14, color: C.text, paddingVertical: 14 },
  eyeBtn: { padding: 4 },
  mainBtn: { backgroundColor: C.wine, borderRadius: 14, paddingVertical: 16, alignItems: "center", marginTop: 4, marginBottom: 24 },
  mainBtnText: { color: "#fff", fontSize: 16, fontWeight: "800", letterSpacing: 0.3 },
  dividerRow: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  divider: { flex: 1, height: 1, backgroundColor: C.border },
  dividerText: { fontSize: 10, fontWeight: "700", color: C.textSub, marginHorizontal: 12, letterSpacing: 0.5 },
  socialRow: { flexDirection: "row", gap: 12, marginBottom: 24 },
  socialBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 12, paddingVertical: 13, borderWidth: 1.5, borderColor: C.border, backgroundColor: C.card },
  socialBtnText: { fontSize: 14, fontWeight: "700", color: C.text },
  switchRow: { flexDirection: "row", justifyContent: "center", alignItems: "center" },
  switchText: { fontSize: 13, color: C.textSub },
  switchLink: { fontSize: 13, fontWeight: "800", color: C.primary, textDecorationLine: "underline" },
  footer: { textAlign: "center", fontSize: 11, color: C.textSub, marginTop: 32, lineHeight: 18 },
});
