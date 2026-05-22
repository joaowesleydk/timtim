import { useState } from "react";
import { Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Header from "../../components/Header";
import { useApp, today, uid, C, Flavor } from "../../context/AppContext";

export default function ProducaoScreen() {
  const { state, dispatch } = useApp();
  const [tab, setTab] = useState<"register" | "flavors">("register");
  const [selFlavor, setSelFlavor] = useState("");
  const [qty, setQty] = useState("");
  const [modal, setModal] = useState(false);
  const [editFlavor, setEditFlavor] = useState<Flavor | null>(null);
  const [fname, setFname] = useState("");
  const [fcost, setFcost] = useState("");
  const [fsale, setFsale] = useState("");
  const [fstock, setFstock] = useState("0");

  const todayStr = today();
  const todayProd = state.production.filter(p => p.date === todayStr);
  const totalToday = todayProd.reduce((s, p) => s + p.qty, 0);

  const byFlavor: Record<string, number> = {};
  todayProd.forEach(p => { byFlavor[p.flavorId] = (byFlavor[p.flavorId] || 0) + p.qty; });

  function addProduction() {
    if (!selFlavor || !qty || isNaN(Number(qty)) || Number(qty) <= 0) {
      Alert.alert("Selecione um sabor e informe a quantidade.");
      return;
    }
    const fl = state.flavors.find(f => f.id === selFlavor)!;
    dispatch({ type: "ADD_PRODUCTION", payload: { id: uid(), date: todayStr, flavorId: selFlavor, qty: Number(qty) } });
    dispatch({ type: "UPDATE_FLAVOR", payload: { ...fl, stock: fl.stock + Number(qty) } });
    setQty("");
  }

  function openNew() { setEditFlavor(null); setFname(""); setFcost(""); setFsale(""); setFstock("0"); setModal(true); }
  function openEdit(f: Flavor) { setEditFlavor(f); setFname(f.name); setFcost(String(f.costPerUnit)); setFsale(String(f.salePrice)); setFstock(String(f.stock)); setModal(true); }

  function saveFlavor() {
    if (!fname.trim() || isNaN(Number(fcost)) || isNaN(Number(fsale))) { Alert.alert("Preencha todos os campos."); return; }
    const payload: Flavor = { id: editFlavor?.id ?? uid(), name: fname.trim(), costPerUnit: Number(fcost), salePrice: Number(fsale), stock: Number(fstock) || 0 };
    dispatch({ type: editFlavor ? "UPDATE_FLAVOR" : "ADD_FLAVOR", payload });
    setModal(false);
  }

  function deleteFlavor(id: string) {
    Alert.alert("Excluir produto?", "", [
      { text: "Cancelar" },
      { text: "Excluir", style: "destructive", onPress: () => dispatch({ type: "DELETE_FLAVOR", payload: id }) },
    ]);
  }

  return (
    <View style={styles.screen}>
      <Header />
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        <View style={styles.pageHeader}>
          <Text style={styles.pageCategory}>CONTROLE</Text>
          <Text style={styles.pageTitle}>Produção</Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity style={[styles.tab, tab === "register" && styles.tabActive]} onPress={() => setTab("register")}>
            <Text style={[styles.tabText, tab === "register" && styles.tabTextActive]}>Registrar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, tab === "flavors" && styles.tabActive]} onPress={() => setTab("flavors")}>
            <Text style={[styles.tabText, tab === "flavors" && styles.tabTextActive]}>Produtos</Text>
          </TouchableOpacity>
        </View>

        {tab === "register" ? (
          <>
            {/* Today summary */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total Produzido Hoje</Text>
                <View style={[styles.iconBox, { backgroundColor: C.purpleLight }]}>
                  <Ionicons name="cafe-outline" size={18} color={C.purple} />
                </View>
              </View>
              <Text style={styles.summaryValue}>{totalToday} unidades</Text>
            </View>

            {/* Register form */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Registrar Lote</Text>
              <Text style={styles.label}>Produto</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                {state.flavors.map(f => (
                  <TouchableOpacity key={f.id} style={[styles.chip, selFlavor === f.id && styles.chipActive]} onPress={() => setSelFlavor(f.id)}>
                    <Text style={[styles.chipText, selFlavor === f.id && styles.chipTextActive]}>{f.name}</Text>
                  </TouchableOpacity>
                ))}
                {state.flavors.length === 0 && <Text style={styles.hint}>Cadastre produtos primeiro →</Text>}
              </ScrollView>
              <Text style={styles.label}>Quantidade produzida</Text>
              <TextInput style={styles.input} keyboardType="numeric" placeholder="Ex: 30" value={qty} onChangeText={setQty} />
              <TouchableOpacity style={styles.primaryBtn} onPress={addProduction}>
                <Ionicons name="add" size={18} color="#fff" />
                <Text style={styles.primaryBtnText}>Registrar Produção</Text>
              </TouchableOpacity>
            </View>

            {/* Today breakdown */}
            {Object.keys(byFlavor).length > 0 && (
              <View style={styles.table}>
                <View style={styles.tableHead}>
                  <Text style={[styles.colText, { flex: 2 }]}>PRODUTO</Text>
                  <Text style={[styles.colText, { flex: 1, textAlign: "right" }]}>QUANTIDADE</Text>
                </View>
                {Object.entries(byFlavor).map(([fid, q], i, arr) => {
                  const fl = state.flavors.find(f => f.id === fid);
                  return (
                    <View key={fid} style={[styles.tableRow, i < arr.length - 1 && styles.rowBorder]}>
                      <Text style={[styles.rowLabel, { flex: 2 }]}>{fl?.name ?? "?"}</Text>
                      <Text style={[styles.rowValue, { flex: 1, textAlign: "right" }]}>{q} un</Text>
                    </View>
                  );
                })}
              </View>
            )}
          </>
        ) : (
          <>
            <TouchableOpacity style={styles.primaryBtn} onPress={openNew}>
              <Ionicons name="add" size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>Novo Produto</Text>
            </TouchableOpacity>

            {state.flavors.map(f => (
              <View key={f.id} style={styles.productCard}>
                <View style={[styles.iconBox, { backgroundColor: C.primaryLight }]}>
                  <Ionicons name="cafe-outline" size={20} color={C.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.productName}>{f.name}</Text>
                  <Text style={styles.productDetail}>Custo: R$ {f.costPerUnit.toFixed(2)} · Venda: R$ {f.salePrice.toFixed(2)}</Text>
                  <View style={styles.productTags}>
                    <View style={[styles.tag, { backgroundColor: C.greenLight }]}>
                      <Text style={[styles.tagText, { color: C.green }]}>Lucro/un: R$ {(f.salePrice - f.costPerUnit).toFixed(2)}</Text>
                    </View>
                    <View style={[styles.tag, { backgroundColor: f.stock <= 5 ? C.redLight : C.purpleLight }]}>
                      <Text style={[styles.tagText, { color: f.stock <= 5 ? C.red : C.purple }]}>Estoque: {f.stock} un</Text>
                    </View>
                  </View>
                </View>
                <View style={styles.rowActions}>
                  <TouchableOpacity onPress={() => openEdit(f)} style={styles.iconBtn}><Ionicons name="pencil-outline" size={16} color={C.textSub} /></TouchableOpacity>
                  <TouchableOpacity onPress={() => deleteFlavor(f.id)} style={styles.iconBtn}><Ionicons name="trash-outline" size={16} color={C.red} /></TouchableOpacity>
                </View>
              </View>
            ))}
            {state.flavors.length === 0 && <Text style={styles.hint}>Nenhum produto cadastrado.</Text>}
          </>
        )}
      </ScrollView>

      <Modal visible={modal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>{editFlavor ? "Editar Produto" : "Novo Produto"}</Text>
            <TextInput style={styles.input} placeholder="Nome (ex: Brigadeiro Gourmet)" value={fname} onChangeText={setFname} />
            <TextInput style={styles.input} placeholder="Custo por unidade (R$)" keyboardType="decimal-pad" value={fcost} onChangeText={setFcost} />
            <TextInput style={styles.input} placeholder="Preço de venda (R$)" keyboardType="decimal-pad" value={fsale} onChangeText={setFsale} />
            <TextInput style={styles.input} placeholder="Estoque inicial (un)" keyboardType="numeric" value={fstock} onChangeText={setFstock} />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModal(false)}>
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={saveFlavor}>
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
  tabText: { fontSize: 13, fontWeight: "700", color: C.textSub },
  tabTextActive: { color: C.primary },
  summaryCard: { backgroundColor: C.card, borderRadius: 14, padding: 16, marginBottom: 14, shadowColor: C.shadow, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  summaryLabel: { fontSize: 13, color: C.textSub, fontWeight: "600" },
  summaryValue: { fontSize: 22, fontWeight: "800", color: C.text },
  iconBox: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  card: { backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 14, shadowColor: C.shadow, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 14, fontWeight: "800", color: C.text, marginBottom: 14 },
  label: { fontSize: 12, fontWeight: "700", color: C.textSub, marginBottom: 8, letterSpacing: 0.3 },
  chip: { backgroundColor: C.bg, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, borderWidth: 1.5, borderColor: C.border },
  chipActive: { backgroundColor: C.primary, borderColor: C.primary },
  chipText: { fontSize: 13, fontWeight: "600", color: C.textSub },
  chipTextActive: { color: "#fff" },
  input: { backgroundColor: C.bg, borderRadius: 12, padding: 14, fontSize: 15, marginBottom: 12, borderWidth: 1.5, borderColor: C.border, color: C.text },
  primaryBtn: { backgroundColor: C.primary, borderRadius: 14, padding: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, marginBottom: 14 },
  primaryBtnText: { color: "#fff", fontWeight: "800", fontSize: 15 },
  hint: { fontSize: 13, color: C.textSub, fontStyle: "italic" },
  table: { backgroundColor: C.card, borderRadius: 16, overflow: "hidden", shadowColor: C.shadow, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2, marginBottom: 14 },
  tableHead: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 10, backgroundColor: C.bg, borderBottomWidth: 1, borderBottomColor: C.border },
  colText: { fontSize: 10, fontWeight: "700", color: C.textSub, letterSpacing: 0.5 },
  tableRow: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 14 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  rowLabel: { fontSize: 14, fontWeight: "600", color: C.text },
  rowValue: { fontSize: 14, fontWeight: "800", color: C.primary },
  productCard: { backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 10, flexDirection: "row", alignItems: "flex-start", gap: 12, shadowColor: C.shadow, shadowOpacity: 0.06, shadowRadius: 6, elevation: 1 },
  productName: { fontSize: 15, fontWeight: "700", color: C.text },
  productDetail: { fontSize: 12, color: C.textSub, marginTop: 2 },
  productTags: { flexDirection: "row", gap: 6, marginTop: 6 },
  tag: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  tagText: { fontSize: 11, fontWeight: "700" },
  rowActions: { flexDirection: "row", gap: 4 },
  iconBtn: { padding: 6 },
  overlay: { flex: 1, backgroundColor: "rgba(26,26,46,0.5)", justifyContent: "flex-end" },
  modalBox: { backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: "800", color: C.text, marginBottom: 16 },
  modalBtns: { flexDirection: "row", gap: 10, marginTop: 4 },
  cancelBtn: { flex: 1, borderRadius: 12, padding: 14, alignItems: "center", borderWidth: 1.5, borderColor: C.border },
  cancelBtnText: { fontSize: 14, fontWeight: "700", color: C.textSub },
  confirmBtn: { flex: 1, borderRadius: 12, padding: 14, alignItems: "center", backgroundColor: C.primary },
  confirmBtnText: { fontSize: 14, fontWeight: "700", color: "#fff" },
});
