import { useState } from "react";
import { Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Header from "../../components/Header";
import { useApp, today, uid, C, Flavor } from "../../context/AppContext";

const CATEGORIES = [
  { key: "ingredients", label: "Ingredientes", icon: "nutrition-outline" },
  { key: "packaging", label: "Embalagens", icon: "cube-outline" },
  { key: "other", label: "Outros", icon: "ellipsis-horizontal-outline" },
] as const;

const PERIODS = ["Hoje", "Semana", "Mês"] as const;

export default function FinanceiroScreen() {
  const { state, dispatch } = useApp();
  const [tab, setTab] = useState<"overview" | "expenses" | "products">("overview");
  const [period, setPeriod] = useState<typeof PERIODS[number]>("Mês");
  const [category, setCategory] = useState<"ingredients" | "packaging" | "other">("ingredients");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [productModal, setProductModal] = useState(false);
  const [editFlavor, setEditFlavor] = useState<Flavor | null>(null);
  const [fname, setFname] = useState("");
  const [fcost, setFcost] = useState("");
  const [fsale, setFsale] = useState("");
  const [fstock, setFstock] = useState("0");

  const todayStr = today();
  const now = new Date();

  function filterByPeriod<T extends { date: string }>(items: T[]) {
    if (period === "Hoje") return items.filter(i => i.date === todayStr);
    if (period === "Semana") {
      const start = new Date(now); start.setDate(now.getDate() - now.getDay());
      return items.filter(i => i.date >= start.toISOString().slice(0, 10));
    }
    return items.filter(i => i.date.startsWith(todayStr.slice(0, 7)));
  }

  const filteredOrders = filterByPeriod(state.orders);
  const filteredExpenses = filterByPeriod(state.expenses);
  const revenue = filteredOrders.reduce((s, o) => s + o.total, 0);
  const totalExpenses = filteredExpenses.reduce((s, e) => s + e.amount, 0);
  const profit = revenue - totalExpenses;
  const margin = revenue > 0 ? (profit / revenue) * 100 : 0;

  const byCategory = CATEGORIES.map(c => ({
    ...c,
    total: filteredExpenses.filter(e => e.category === c.key).reduce((s, e) => s + e.amount, 0),
  }));

  const productMargins = state.flavors.map(f => {
    const items = state.orders.flatMap(o => o.items.filter(i => i.flavorId === f.id));
    const fRev = items.reduce((s, i) => s + i.qty * i.price, 0);
    const fCost = items.reduce((s, i) => s + i.qty * f.costPerUnit, 0);
    const fProfit = fRev - fCost;
    const fMargin = fRev > 0 ? (fProfit / fRev) * 100 : 0;
    return { ...f, fRev, fProfit, fMargin };
  }).sort((a, b) => b.fProfit - a.fProfit);

  function addExpense() {
    if (!description.trim() || !amount || isNaN(Number(amount)) || Number(amount) <= 0) { Alert.alert("Preencha todos os campos."); return; }
    dispatch({ type: "ADD_EXPENSE", payload: { id: uid(), date: todayStr, category, description: description.trim(), amount: Number(amount) } });
    setDescription(""); setAmount("");
  }

  function openNewProduct() { setEditFlavor(null); setFname(""); setFcost(""); setFsale(""); setFstock("0"); setProductModal(true); }
  function openEditProduct(f: Flavor) { setEditFlavor(f); setFname(f.name); setFcost(String(f.costPerUnit)); setFsale(String(f.salePrice)); setFstock(String(f.stock)); setProductModal(true); }

  function saveProduct() {
    if (!fname.trim() || isNaN(Number(fcost)) || isNaN(Number(fsale))) { Alert.alert("Preencha todos os campos."); return; }
    const payload: Flavor = { id: editFlavor?.id ?? uid(), name: fname.trim(), costPerUnit: Number(fcost), salePrice: Number(fsale), stock: Number(fstock) || 0 };
    dispatch({ type: editFlavor ? "UPDATE_FLAVOR" : "ADD_FLAVOR", payload });
    setProductModal(false);
  }

  return (
    <View style={styles.screen}>
      <Header />
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        <View style={styles.pageHeader}>
          <Text style={styles.pageCategory}>SAÚDE DO NEGÓCIO</Text>
          <Text style={styles.pageTitle}>Finanças</Text>
        </View>

        <View style={styles.tabs}>
          {(["overview", "expenses", "products"] as const).map(t => (
            <TouchableOpacity key={t} style={[styles.tab, tab === t && styles.tabActive]} onPress={() => setTab(t)}>
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                {t === "overview" ? "Visão Geral" : t === "expenses" ? "Gastos" : "Produtos"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {tab === "overview" && (
          <>
            <View style={styles.periodRow}>
              {PERIODS.map(p => (
                <TouchableOpacity key={p} style={[styles.periodBtn, period === p && styles.periodBtnActive]} onPress={() => setPeriod(p)}>
                  <Text style={[styles.periodText, period === p && styles.periodTextActive]}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={[styles.heroCard, { backgroundColor: profit >= 0 ? C.green : C.red }]}>
              <View>
                <Text style={styles.heroLabel}>{profit >= 0 ? "Lucro" : "Prejuízo"} — {period}</Text>
                <Text style={styles.heroValue}>R$ {Math.abs(profit).toFixed(2).replace(".", ",")}</Text>
              </View>
              <View style={styles.marginBadge}>
                <Text style={styles.marginText}>{margin.toFixed(0)}%</Text>
                <Text style={styles.marginSub}>margem</Text>
              </View>
            </View>

            <View style={styles.metricsRow}>
              <View style={[styles.metricCard, { borderTopColor: C.green }]}>
                <View style={[styles.iconBox, { backgroundColor: C.greenLight }]}>
                  <Ionicons name="trending-up-outline" size={16} color={C.green} />
                </View>
                <Text style={styles.metricValue}>R$ {revenue.toFixed(2)}</Text>
                <Text style={styles.metricLabel}>Faturamento</Text>
              </View>
              <View style={[styles.metricCard, { borderTopColor: C.orange }]}>
                <View style={[styles.iconBox, { backgroundColor: C.orangeLight }]}>
                  <Ionicons name="trending-down-outline" size={16} color={C.orange} />
                </View>
                <Text style={styles.metricValue}>R$ {totalExpenses.toFixed(2)}</Text>
                <Text style={styles.metricLabel}>Gastos</Text>
              </View>
            </View>

            {/* Category bars */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Gastos por Categoria</Text>
              {byCategory.map(c => (
                <View key={c.key} style={styles.catRow}>
                  <View style={[styles.iconBox, { backgroundColor: C.orangeLight }]}>
                    <Ionicons name={c.icon as any} size={14} color={C.orange} />
                  </View>
                  <View style={{ flex: 1, marginHorizontal: 10 }}>
                    <Text style={styles.catLabel}>{c.label}</Text>
                    <View style={styles.catBarBg}>
                      <View style={[styles.catBar, { width: totalExpenses > 0 ? `${(c.total / totalExpenses) * 100}%` : "0%" }]} />
                    </View>
                  </View>
                  <Text style={styles.catValue}>R$ {c.total.toFixed(2)}</Text>
                </View>
              ))}
            </View>

            {/* Product margins */}
            {productMargins.length > 0 && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Margem por Produto</Text>
                <View style={styles.tableHead}>
                  <Text style={[styles.colText, { flex: 2 }]}>PRODUTO</Text>
                  <Text style={[styles.colText, { flex: 1, textAlign: "center" }]}>LUCRO/UN</Text>
                  <Text style={[styles.colText, { flex: 1, textAlign: "right" }]}>MARGEM</Text>
                </View>
                {productMargins.map((f, i) => (
                  <View key={f.id} style={[styles.tableRow, i < productMargins.length - 1 && styles.rowBorder]}>
                    <Text style={[styles.rowLabel, { flex: 2 }]}>{f.name}</Text>
                    <Text style={[styles.rowSub, { flex: 1, textAlign: "center" }]}>R$ {(f.salePrice - f.costPerUnit).toFixed(2)}</Text>
                    <View style={{ flex: 1, alignItems: "flex-end" }}>
                      <View style={[styles.marginPill, { backgroundColor: f.fMargin >= 30 ? C.greenLight : f.fMargin >= 10 ? C.orangeLight : C.redLight }]}>
                        <Text style={[styles.marginPillText, { color: f.fMargin >= 30 ? C.green : f.fMargin >= 10 ? C.orange : C.red }]}>{f.fMargin.toFixed(0)}%</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </>
        )}

        {tab === "expenses" && (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Registrar Gasto</Text>
              <Text style={styles.label}>Categoria</Text>
              <View style={styles.catChips}>
                {CATEGORIES.map(c => (
                  <TouchableOpacity key={c.key} style={[styles.catChip, category === c.key && styles.catChipActive]} onPress={() => setCategory(c.key)}>
                    <Ionicons name={c.icon as any} size={14} color={category === c.key ? C.primary : C.textSub} />
                    <Text style={[styles.catChipText, category === c.key && styles.catChipTextActive]}>{c.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.label}>Descrição</Text>
              <TextInput style={styles.input} placeholder="Ex: Chocolate em pó 1kg" value={description} onChangeText={setDescription} />
              <Text style={styles.label}>Valor (R$)</Text>
              <TextInput style={styles.input} keyboardType="decimal-pad" placeholder="Ex: 28.50" value={amount} onChangeText={setAmount} />
              <TouchableOpacity style={styles.primaryBtn} onPress={addExpense}>
                <Ionicons name="add" size={18} color="#fff" />
                <Text style={styles.primaryBtnText}>Registrar Gasto</Text>
              </TouchableOpacity>
            </View>

            {state.expenses.slice().reverse().map(e => {
              const cat = CATEGORIES.find(c => c.key === e.category);
              return (
                <View key={e.id} style={styles.expenseCard}>
                  <View style={[styles.iconBox, { backgroundColor: C.orangeLight }]}>
                    <Ionicons name={cat?.icon as any} size={16} color={C.orange} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.expenseName}>{e.description}</Text>
                    <Text style={styles.expenseDetail}>{cat?.label} · {e.date}</Text>
                  </View>
                  <Text style={styles.expenseAmount}>R$ {e.amount.toFixed(2)}</Text>
                  <TouchableOpacity onPress={() => dispatch({ type: "DELETE_EXPENSE", payload: e.id })} style={{ marginLeft: 8 }}>
                    <Ionicons name="trash-outline" size={16} color={C.red} />
                  </TouchableOpacity>
                </View>
              );
            })}
          </>
        )}

        {tab === "products" && (
          <>
            <TouchableOpacity style={styles.primaryBtn} onPress={openNewProduct}>
              <Ionicons name="add" size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>Novo Produto</Text>
            </TouchableOpacity>
            {state.flavors.map(f => (
              <View key={f.id} style={styles.productCard}>
                <View style={[styles.iconBox, { backgroundColor: C.primaryLight }]}>
                  <Ionicons name="cafe-outline" size={18} color={C.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.productName}>{f.name}</Text>
                  <Text style={styles.productDetail}>Custo: R$ {f.costPerUnit.toFixed(2)} · Venda: R$ {f.salePrice.toFixed(2)}</Text>
                  <View style={styles.productTags}>
                    <View style={[styles.tag, { backgroundColor: C.greenLight }]}>
                      <Text style={[styles.tagText, { color: C.green }]}>+R$ {(f.salePrice - f.costPerUnit).toFixed(2)}/un</Text>
                    </View>
                    <View style={[styles.tag, { backgroundColor: f.stock <= 5 ? C.redLight : C.purpleLight }]}>
                      <Text style={[styles.tagText, { color: f.stock <= 5 ? C.red : C.purple }]}>{f.stock} un</Text>
                    </View>
                  </View>
                </View>
                <View style={styles.rowActions}>
                  <TouchableOpacity onPress={() => openEditProduct(f)} style={styles.iconBtn}><Ionicons name="pencil-outline" size={16} color={C.textSub} /></TouchableOpacity>
                  <TouchableOpacity onPress={() => dispatch({ type: "DELETE_FLAVOR", payload: f.id })} style={styles.iconBtn}><Ionicons name="trash-outline" size={16} color={C.red} /></TouchableOpacity>
                </View>
              </View>
            ))}
            {state.flavors.length === 0 && <Text style={styles.hint}>Nenhum produto cadastrado.</Text>}
          </>
        )}
      </ScrollView>

      <Modal visible={productModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>{editFlavor ? "Editar Produto" : "Novo Produto"}</Text>
            <TextInput style={styles.input} placeholder="Nome (ex: Brigadeiro Gourmet)" value={fname} onChangeText={setFname} />
            <TextInput style={styles.input} placeholder="Custo por unidade (R$)" keyboardType="decimal-pad" value={fcost} onChangeText={setFcost} />
            <TextInput style={styles.input} placeholder="Preço de venda (R$)" keyboardType="decimal-pad" value={fsale} onChangeText={setFsale} />
            <TextInput style={styles.input} placeholder="Estoque inicial (un)" keyboardType="numeric" value={fstock} onChangeText={setFstock} />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setProductModal(false)}>
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={saveProduct}>
                <Text style={styles.confirmBtnText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  pageHeader: { marginBottom: 16 },
  pageCategory: { fontSize: 11, fontWeight: "700", color: C.textSub, letterSpacing: 1 },
  pageTitle: { fontSize: 22, fontWeight: "800", color: C.text, marginTop: 2 },
  tabs: { flexDirection: "row", backgroundColor: C.border, borderRadius: 14, padding: 4, marginBottom: 16 },
  tab: { flex: 1, paddingVertical: 9, borderRadius: 11, alignItems: "center" },
  tabActive: { backgroundColor: C.card, shadowColor: C.shadow, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 12, fontWeight: "700", color: C.textSub },
  tabTextActive: { color: C.primary },
  periodRow: { flexDirection: "row", backgroundColor: C.border, borderRadius: 12, padding: 4, marginBottom: 14 },
  periodBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: "center" },
  periodBtnActive: { backgroundColor: C.card, elevation: 2 },
  periodText: { fontSize: 13, fontWeight: "700", color: C.textSub },
  periodTextActive: { color: C.primary },
  heroCard: { borderRadius: 20, padding: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  heroLabel: { fontSize: 12, color: "rgba(255,255,255,0.85)", fontWeight: "600" },
  heroValue: { fontSize: 32, fontWeight: "800", color: "#fff", marginTop: 4 },
  marginBadge: { backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 14, padding: 12, alignItems: "center" },
  marginText: { fontSize: 22, fontWeight: "800", color: "#fff" },
  marginSub: { fontSize: 10, color: "rgba(255,255,255,0.8)", marginTop: 2 },
  metricsRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  metricCard: { flex: 1, backgroundColor: C.card, borderRadius: 14, padding: 14, borderTopWidth: 3, shadowColor: C.shadow, shadowOpacity: 0.06, shadowRadius: 6, elevation: 1 },
  iconBox: { width: 32, height: 32, borderRadius: 9, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  metricValue: { fontSize: 15, fontWeight: "800", color: C.text },
  metricLabel: { fontSize: 11, color: C.textSub, marginTop: 2 },
  card: { backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 14, shadowColor: C.shadow, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 14, fontWeight: "800", color: C.text, marginBottom: 14 },
  catRow: { flexDirection: "row", alignItems: "center", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.border },
  catLabel: { fontSize: 12, color: C.text, fontWeight: "600", marginBottom: 4 },
  catBarBg: { height: 5, backgroundColor: C.border, borderRadius: 3, overflow: "hidden" },
  catBar: { height: 5, backgroundColor: C.orange, borderRadius: 3 },
  catValue: { fontSize: 12, fontWeight: "800", color: C.text, width: 72, textAlign: "right" },
  tableHead: { flexDirection: "row", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.border, marginBottom: 4 },
  colText: { fontSize: 10, fontWeight: "700", color: C.textSub, letterSpacing: 0.5 },
  tableRow: { flexDirection: "row", alignItems: "center", paddingVertical: 10 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  rowLabel: { fontSize: 13, fontWeight: "600", color: C.text },
  rowSub: { fontSize: 12, color: C.textSub },
  marginPill: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  marginPillText: { fontSize: 12, fontWeight: "800" },
  label: { fontSize: 12, fontWeight: "700", color: C.textSub, marginBottom: 8, letterSpacing: 0.3 },
  catChips: { flexDirection: "row", gap: 8, marginBottom: 14 },
  catChip: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4, borderRadius: 12, paddingVertical: 9, backgroundColor: C.bg, borderWidth: 1.5, borderColor: C.border },
  catChipActive: { backgroundColor: C.primaryLight, borderColor: C.primary },
  catChipText: { fontSize: 11, fontWeight: "700", color: C.textSub },
  catChipTextActive: { color: C.primary },
  input: { backgroundColor: C.bg, borderRadius: 12, padding: 14, fontSize: 15, marginBottom: 12, borderWidth: 1.5, borderColor: C.border, color: C.text },
  primaryBtn: { backgroundColor: C.primary, borderRadius: 14, padding: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginBottom: 14 },
  primaryBtnText: { color: "#fff", fontWeight: "800", fontSize: 15 },
  expenseCard: { backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 12, shadowColor: C.shadow, shadowOpacity: 0.05, shadowRadius: 4, elevation: 1 },
  expenseName: { fontSize: 14, fontWeight: "700", color: C.text },
  expenseDetail: { fontSize: 12, color: C.textSub, marginTop: 2 },
  expenseAmount: { fontSize: 14, fontWeight: "800", color: C.orange },
  productCard: { backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 10, flexDirection: "row", alignItems: "flex-start", gap: 12, shadowColor: C.shadow, shadowOpacity: 0.06, shadowRadius: 6, elevation: 1 },
  productName: { fontSize: 15, fontWeight: "700", color: C.text },
  productDetail: { fontSize: 12, color: C.textSub, marginTop: 2 },
  productTags: { flexDirection: "row", gap: 6, marginTop: 6 },
  tag: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  tagText: { fontSize: 11, fontWeight: "700" },
  rowActions: { flexDirection: "row", gap: 4 },
  iconBtn: { padding: 6 },
  hint: { fontSize: 13, color: C.textSub, fontStyle: "italic", textAlign: "center", marginTop: 20 },
  overlay: { flex: 1, backgroundColor: "rgba(26,26,46,0.5)", justifyContent: "flex-end" },
  modalBox: { backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: "800", color: C.text, marginBottom: 16 },
  modalBtns: { flexDirection: "row", gap: 10, marginTop: 4 },
  cancelBtn: { flex: 1, borderRadius: 12, padding: 14, alignItems: "center", borderWidth: 1.5, borderColor: C.border },
  cancelBtnText: { fontSize: 14, fontWeight: "700", color: C.textSub },
  confirmBtn: { flex: 1, borderRadius: 12, padding: 14, alignItems: "center", backgroundColor: C.primary },
  confirmBtnText: { fontSize: 14, fontWeight: "700", color: "#fff" },
});
