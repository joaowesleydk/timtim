import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { C, useApp } from "../context/AppContext";

export default function PerfilScreen() {
  const { state, dispatch } = useApp();
  const router = useRouter();

  const totalOrders = state.orders.length;
  const totalClients = state.clients.length;
  const totalRevenue = state.orders.reduce((s, o) => s + o.total, 0);

  function handleLogout() {
    Alert.alert("Sair da conta", "Tem certeza que deseja sair?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Sair",
        style: "destructive",
        onPress: () => {
          dispatch({ type: "SET_LOGGED_IN", payload: false });
          router.replace("/register");
        },
      },
    ]);
  }

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={22} color={C.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Perfil</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{state.userName?.[0]?.toUpperCase() ?? "U"}</Text>
          </View>
          <Text style={styles.userName}>{state.userName}</Text>
          <Text style={styles.userRole}>Confeiteira · TimTim Pro</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalOrders}</Text>
            <Text style={styles.statLabel}>Vendas</Text>
          </View>
          <View style={[styles.statCard, styles.statCardMiddle]}>
            <Text style={styles.statValue}>{totalClients}</Text>
            <Text style={styles.statLabel}>Clientes</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>R${totalRevenue.toFixed(0)}</Text>
            <Text style={styles.statLabel}>Faturado</Text>
          </View>
        </View>

        {/* Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Conta</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={[styles.infoIcon, { backgroundColor: C.primaryLight }]}>
                <Ionicons name="person-outline" size={18} color={C.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoLabel}>Nome</Text>
                <Text style={styles.infoValue}>{state.userName || "—"}</Text>
              </View>
            </View>

            <View style={styles.infoDivider} />

            <View style={styles.infoRow}>
              <View style={[styles.infoIcon, { backgroundColor: C.wineLight }]}>
                <Ionicons name="shield-checkmark-outline" size={18} color={C.wine} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoLabel}>Plano</Text>
                <Text style={styles.infoValue}>TimTim Pro</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Configurações</Text>

          <View style={styles.infoCard}>
            <TouchableOpacity style={styles.infoRow}>
              <View style={[styles.infoIcon, { backgroundColor: C.orangeLight }]}>
                <Ionicons name="notifications-outline" size={18} color={C.orange} />
              </View>
              <Text style={[styles.infoValue, { flex: 1 }]}>Notificações</Text>
              <Ionicons name="chevron-forward" size={16} color={C.textSub} />
            </TouchableOpacity>

            <View style={styles.infoDivider} />

            <TouchableOpacity style={styles.infoRow}>
              <View style={[styles.infoIcon, { backgroundColor: C.purpleLight }]}>
                <Ionicons name="help-circle-outline" size={18} color={C.purple} />
              </View>
              <Text style={[styles.infoValue, { flex: 1 }]}>Ajuda e Suporte</Text>
              <Ionicons name="chevron-forward" size={16} color={C.textSub} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={C.wine} />
          <Text style={styles.logoutText}>Sair da conta</Text>
        </TouchableOpacity>

        <Text style={styles.footer}>© 2024 TimTim · Todos os direitos reservados.</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 14,
    backgroundColor: C.card,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.bg, alignItems: "center", justifyContent: "center" },
  headerTitle: { fontSize: 17, fontWeight: "800", color: C.text },
  content: { padding: 24, paddingBottom: 48 },
  avatarSection: { alignItems: "center", marginBottom: 28 },
  avatarCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: C.wine,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    shadowColor: C.wine,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  avatarText: { fontSize: 36, fontWeight: "800", color: "#fff" },
  userName: { fontSize: 22, fontWeight: "800", color: C.text, marginBottom: 4 },
  userRole: { fontSize: 13, color: C.textSub },
  statsRow: { flexDirection: "row", backgroundColor: C.card, borderRadius: 20, marginBottom: 28, shadowColor: C.shadow, shadowOpacity: 0.08, shadowRadius: 10, elevation: 2 },
  statCard: { flex: 1, alignItems: "center", paddingVertical: 18 },
  statCardMiddle: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: C.border },
  statValue: { fontSize: 18, fontWeight: "800", color: C.wine, marginBottom: 4 },
  statLabel: { fontSize: 11, color: C.textSub, fontWeight: "600" },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 13, fontWeight: "700", color: C.textSub, letterSpacing: 0.5, marginBottom: 10, marginLeft: 4 },
  infoCard: { backgroundColor: C.card, borderRadius: 16, overflow: "hidden", shadowColor: C.shadow, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
  infoRow: { flexDirection: "row", alignItems: "center", padding: 16, gap: 14 },
  infoIcon: { width: 38, height: 38, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  infoLabel: { fontSize: 11, color: C.textSub, marginBottom: 2 },
  infoValue: { fontSize: 14, fontWeight: "700", color: C.text },
  infoDivider: { height: 1, backgroundColor: C.border, marginLeft: 68 },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderWidth: 1.5,
    borderColor: C.wine,
    borderRadius: 14,
    paddingVertical: 15,
    marginBottom: 24,
    backgroundColor: C.wineLight,
  },
  logoutText: { fontSize: 15, fontWeight: "800", color: C.wine },
  footer: { textAlign: "center", fontSize: 11, color: C.textSub },
});
