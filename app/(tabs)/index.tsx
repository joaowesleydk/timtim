import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import Header from "../../components/Header";
import { useApp, today, C } from "../../context/AppContext";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function HomeScreen() {
  const { state } = useApp();
  const router = useRouter();
  const todayStr = today();

  const todayOrders = state.orders.filter(o => o.date === todayStr);
  const todayExpenses = state.expenses.filter(e => e.date === todayStr);
  const todayProduction = state.production.filter(p => p.date === todayStr);

  const revenue = todayOrders.reduce((s, o) => s + o.total, 0);
  const expenses = todayExpenses.reduce((s, e) => s + e.amount, 0);
  const profit = revenue - expenses;
  const totalProduced = todayProduction.reduce((s, p) => s + p.qty, 0);
  const totalDebt = state.clients.reduce((s, c) => s + c.debt, 0);
  const activeOrders = state.orders.filter(o => o.status === "active").length;
  const lowStock = state.flavors.filter(f => f.stock <= 5);

  const recent = [...state.orders].sort((a, b) => b.id.localeCompare(a.id)).slice(0, 4);
  const dateLabel = format(new Date(), "EEEE, d 'de' MMMM", { locale: ptBR });

  return (
    <View style={styles.screen}>
      <Header />
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        <View style={styles.pageHeader}>
          <Text style={styles.pageCategory}>PAINEL GERAL</Text>
          <Text style={styles.pageTitle}>Início</Text>
          <Text style={styles.dateText}>{dateLabel}</Text>
        </View>

        {/* Profit hero */}
        <View style={[styles.heroCard, { backgroundColor: profit >= 0 ? C.primary : C.red }]}>
          <View style={styles.heroLeft}>
            <Text style={styles.heroLabel}>Lucro Líquido Hoje</Text>
            <Text style={styles.heroValue}>R$ {Math.abs(profit).toFixed(2).replace(".", ",")}</Text>
            <Text style={styles.heroSub}>{profit >= 0 ? "📈 Resultado positivo" : "📉 Resultado negativo"}</Text>
          </View>
          <Ionicons name={profit >= 0 ? "trending-up" : "trending-down"} size={48} color="rgba(255,255,255,0.3)" />
        </View>

        {/* Metric cards */}
        <View style={styles.metricsGrid}>
          <MetricCard icon="storefront-outline" label="Pedidos Hoje" value={String(todayOrders.length)} iconBg={C.primaryLight} iconColor={C.primary} />
          <MetricCard icon="cafe-outline" label="Produzidos" value={`${totalProduced} un`} iconBg={C.purpleLight} iconColor={C.purple} />
          <MetricCard icon="cash-outline" label="Faturamento" value={`R$ ${revenue.toFixed(2)}`} iconBg={C.greenLight} iconColor={C.green} />
          <MetricCard icon="document-text-outline" label="Encomendas" value={String(activeOrders)} iconBg={C.orangeLight} iconColor={C.orange} />
        </View>

        {/* Alerts */}
        {(totalDebt > 0 || lowStock.length > 0) && (
          <>
            <Text style={styles.sectionTitle}>Alertas</Text>
            {totalDebt > 0 && (
              <TouchableOpacity style={styles.alertCard} onPress={() => router.push("/(tabs)/clientes")}>
                <View style={[styles.alertIconBox, { backgroundColor: C.primaryLight }]}>
                  <Ionicons name="card-outline" size={18} color={C.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.alertTitle}>Cobranças pendentes</Text>
                  <Text style={styles.alertSub}>Total em débito: R$ {totalDebt.toFixed(2)}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color={C.textSub} />
              </TouchableOpacity>
            )}
            {lowStock.map(f => (
              <View key={f.id} style={[styles.alertCard, { borderLeftColor: C.red }]}>
                <View style={[styles.alertIconBox, { backgroundColor: C.redLight }]}>
                  <Ionicons name="warning-outline" size={18} color={C.red} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.alertTitle}>Estoque crítico</Text>
                  <Text style={styles.alertSub}>{f.name} — {f.stock} un restantes</Text>
                </View>
              </View>
            ))}
          </>
        )}

        {/* Quick actions */}
        <Text style={styles.sectionTitle}>Ações Rápidas</Text>
        <View style={styles.actionsRow}>
          <QuickAction icon="add-circle-outline" label="Nova Venda" color={C.primary} bg={C.primaryLight} onPress={() => router.push("/(tabs)/vendas")} />
          <QuickAction icon="person-add-outline" label="Novo Cliente" color={C.purple} bg={C.purpleLight} onPress={() => router.push("/(tabs)/clientes")} />
          <QuickAction icon="receipt-outline" label="Novo Gasto" color={C.orange} bg={C.orangeLight} onPress={() => router.push("/(tabs)/financeiro")} />
          <QuickAction icon="cafe-outline" label="Produção" color={C.green} bg={C.greenLight} onPress={() => router.push("/(tabs)/producao")} />
        </View>

        {/* Recent activity */}
        {recent.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Atividade Recente</Text>
            <View style={styles.table}>
              {recent.map((o, i) => {
                const client = state.clients.find(c => c.id === o.clientId);
                const payIcon = o.paymentMethod === "pix" ? "logo-paypal" : o.paymentMethod === "card" ? "card-outline" : o.paymentMethod === "cash" ? "cash-outline" : "time-outline";
                return (
                  <View key={o.id} style={[styles.actRow, i < recent.length - 1 && styles.actBorder]}>
                    <View style={[styles.actIconBox, { backgroundColor: C.primaryLight }]}>
                      <Ionicons name={payIcon as any} size={16} color={C.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.actName}>{client?.name ?? "Venda avulsa"}</Text>
                      <Text style={styles.actDate}>{o.date} · {o.items.length} item(s)</Text>
                    </View>
                    <Text style={styles.actValue}>R$ {o.total.toFixed(2)}</Text>
                  </View>
                );
              })}
            </View>
          </>
        )}

        {state.flavors.length === 0 && (
          <View style={styles.welcomeCard}>
            <Text style={styles.welcomeTitle}>👋 Bem-vinda ao TimTim!</Text>
            <Text style={styles.welcomeSub}>Comece cadastrando seus produtos em Finanças → Produtos.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function MetricCard({ icon, label, value, iconBg, iconColor }: { icon: string; label: string; value: string; iconBg: string; iconColor: string }) {
  return (
    <View style={styles.metricCard}>
      <View style={[styles.metricIcon, { backgroundColor: iconBg }]}>
        <Ionicons name={icon as any} size={18} color={iconColor} />
      </View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function QuickAction({ icon, label, color, bg, onPress }: { icon: string; label: string; color: string; bg: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.quickCard} onPress={onPress}>
      <View style={[styles.quickIcon, { backgroundColor: bg }]}>
        <Ionicons name={icon as any} size={22} color={color} />
      </View>
      <Text style={styles.quickLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  pageHeader: { marginBottom: 16 },
  pageCategory: { fontSize: 11, fontWeight: "700", color: C.textSub, letterSpacing: 1 },
  pageTitle: { fontSize: 22, fontWeight: "800", color: C.text, marginTop: 2 },
  dateText: { fontSize: 12, color: C.textSub, marginTop: 2, textTransform: "capitalize" },
  heroCard: { borderRadius: 20, padding: 22, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  heroLeft: { flex: 1 },
  heroLabel: { fontSize: 12, color: "rgba(255,255,255,0.8)", fontWeight: "600" },
  heroValue: { fontSize: 34, fontWeight: "800", color: "#fff", marginVertical: 4 },
  heroSub: { fontSize: 12, color: "rgba(255,255,255,0.85)" },
  metricsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 20 },
  metricCard: { backgroundColor: C.card, borderRadius: 14, padding: 14, width: "47.5%", shadowColor: C.shadow, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
  metricIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", marginBottom: 10 },
  metricValue: { fontSize: 17, fontWeight: "800", color: C.text },
  metricLabel: { fontSize: 11, color: C.textSub, marginTop: 2 },
  sectionTitle: { fontSize: 14, fontWeight: "800", color: C.text, marginBottom: 10 },
  alertCard: { backgroundColor: C.card, borderRadius: 14, padding: 14, flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 8, borderLeftWidth: 3, borderLeftColor: C.primary, shadowColor: C.shadow, shadowOpacity: 0.06, shadowRadius: 6, elevation: 1 },
  alertIconBox: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  alertTitle: { fontSize: 13, fontWeight: "700", color: C.text },
  alertSub: { fontSize: 12, color: C.textSub, marginTop: 1 },
  actionsRow: { flexDirection: "row", gap: 10, marginBottom: 20 },
  quickCard: { flex: 1, backgroundColor: C.card, borderRadius: 14, padding: 12, alignItems: "center", shadowColor: C.shadow, shadowOpacity: 0.06, shadowRadius: 6, elevation: 1 },
  quickIcon: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  quickLabel: { fontSize: 10, fontWeight: "700", color: C.text, textAlign: "center" },
  table: { backgroundColor: C.card, borderRadius: 16, overflow: "hidden", shadowColor: C.shadow, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2, marginBottom: 16 },
  actRow: { flexDirection: "row", alignItems: "center", padding: 14, gap: 12 },
  actBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  actIconBox: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  actName: { fontSize: 13, fontWeight: "700", color: C.text },
  actDate: { fontSize: 11, color: C.textSub, marginTop: 1 },
  actValue: { fontSize: 13, fontWeight: "800", color: C.green },
  welcomeCard: { backgroundColor: C.primaryLight, borderRadius: 16, padding: 24, alignItems: "center", marginTop: 8 },
  welcomeTitle: { fontSize: 17, fontWeight: "800", color: C.primary, marginBottom: 8 },
  welcomeSub: { fontSize: 13, color: C.text, textAlign: "center", lineHeight: 20 },
});
