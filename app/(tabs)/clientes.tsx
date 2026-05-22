import { useState } from "react";
import {
  Alert, Modal, ScrollView, StyleSheet, Text,
  TextInput, TouchableOpacity, View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Header from "../../components/Header";
import { useApp, uid, C, Client } from "../../context/AppContext";

function getInitials(name: string) {
  return name.split(" ").slice(0, 2).map(n => n[0]).join("").toUpperCase();
}

function getAvatarColor(name: string) {
  const colors = [C.primary, C.purple, C.accent, C.green, "#3498DB", "#E67E22"];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + hash;
  return colors[hash % colors.length];
}

export default function ClientesScreen() {
  const { state, dispatch } = useApp();
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(false);
  const [editClient, setEditClient] = useState<Client | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [debtModal, setDebtModal] = useState<Client | null>(null);
  const [debtAmount, setDebtAmount] = useState("");
  const [showAll, setShowAll] = useState(false);

  const totalDebt = state.clients.reduce((s, c) => s + c.debt, 0);
  const activeOrders = state.orders.filter(o => o.status === "active");

  const filtered = state.clients.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );
  const displayed = showAll ? filtered : filtered.slice(0, 5);

  function openNew() {
    setEditClient(null); setName(""); setPhone(""); setModal(true);
  }
  function openEdit(c: Client) {
    setEditClient(c); setName(c.name); setPhone(c.phone); setModal(true);
  }
  function saveClient() {
    if (!name.trim()) { Alert.alert("Informe o nome."); return; }
    const payload: Client = { id: editClient?.id ?? uid(), name: name.trim(), phone: phone.trim(), debt: editClient?.debt ?? 0 };
    dispatch({ type: editClient ? "UPDATE_CLIENT" : "ADD_CLIENT", payload });
    setModal(false);
  }
  function deleteClient(id: string) {
    Alert.alert("Excluir cliente?", "", [
      { text: "Cancelar" },
      { text: "Excluir", style: "destructive", onPress: () => dispatch({ type: "DELETE_CLIENT", payload: id }) },
    ]);
  }
  function payDebt() {
    if (!debtModal) return;
    const val = Number(debtAmount);
    if (isNaN(val) || val <= 0) { Alert.alert("Valor inválido."); return; }
    dispatch({ type: "UPDATE_CLIENT", payload: { ...debtModal, debt: Math.max(0, debtModal.debt - val) } });
    setDebtModal(null); setDebtAmount("");
  }

  function getStatus(c: Client): { label: string; color: string; bg: string } {
    const hasOrder = activeOrders.some(o => o.clientId === c.id);
    if (hasOrder) return { label: "ENCOMENDA\nATIVA", color: C.primary, bg: C.primaryLight };
    if (c.debt > 0) return { label: "EM DÉBITO", color: C.red, bg: C.redLight };
    return { label: "EM DIA", color: C.green, bg: C.greenLight };
  }

  return (
    <View style={styles.screen}>
      <Header />
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Page title */}
        <View style={styles.pageHeader}>
          <Text style={styles.pageCategory}>GESTÃO DE CARTEIRA</Text>
          <Text style={styles.pageTitle}>Clientes</Text>
        </View>

        {/* Search */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color={C.textSub} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar cliente por nome ou telefone..."
            placeholderTextColor={C.textSub}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Summary cards */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Saldo Devedor Total</Text>
            <View style={[styles.summaryIcon, { backgroundColor: C.orangeLight }]}>
              <Ionicons name="wallet-outline" size={18} color={C.orange} />
            </View>
          </View>
          <Text style={[styles.summaryValue, { color: totalDebt > 0 ? C.primary : C.green }]}>
            R$ {totalDebt.toFixed(2).replace(".", ",")}
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Encomendas Ativas</Text>
            <View style={[styles.summaryIcon, { backgroundColor: C.primaryLight }]}>
              <Ionicons name="basket-outline" size={18} color={C.primary} />
            </View>
          </View>
          <Text style={styles.summaryValue}>{activeOrders.length} pedidos</Text>
        </View>

        {/* Add button */}
        <TouchableOpacity style={styles.addBtn} onPress={openNew}>
          <Ionicons name="add" size={18} color={C.primary} />
          <Text style={styles.addBtnText}>Novo Cliente</Text>
        </TouchableOpacity>

        {/* Client table */}
        <View style={styles.tableHeader}>
          <Text style={styles.tableHeaderText}>Clientes Recentes</Text>
          <TouchableOpacity onPress={() => setShowAll(v => !v)}>
            <Text style={styles.verTodos}>{showAll ? "Ver Menos" : "Ver Todos"} →</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.table}>
          {/* Column headers */}
          <View style={styles.colHeader}>
            <Text style={[styles.colText, { flex: 2 }]}>CLIENTE</Text>
            <Text style={[styles.colText, { flex: 1.5, textAlign: "center" }]}>STATUS</Text>
            <Text style={[styles.colText, { flex: 1, textAlign: "right" }]}>SALDO</Text>
          </View>

          {displayed.length === 0 && (
            <View style={styles.emptyRow}>
              <Text style={styles.emptyText}>Nenhum cliente encontrado.</Text>
            </View>
          )}

          {displayed.map((c, i) => {
            const status = getStatus(c);
            const color = getAvatarColor(c.name);
            return (
              <TouchableOpacity
                key={c.id}
                style={[styles.tableRow, i < displayed.length - 1 && styles.tableRowBorder]}
                onPress={() => openEdit(c)}
                onLongPress={() => deleteClient(c.id)}
              >
                {/* Avatar + name */}
                <View style={[styles.clientCell, { flex: 2 }]}>
                  <View style={[styles.avatar, { backgroundColor: color }]}>
                    <Text style={styles.avatarText}>{getInitials(c.name)}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.clientName} numberOfLines={1}>{c.name}</Text>
                    {c.phone ? <Text style={styles.clientPhone}>{c.phone}</Text> : null}
                  </View>
                </View>

                {/* Status badge */}
                <View style={{ flex: 1.5, alignItems: "center" }}>
                  <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                    <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
                  </View>
                </View>

                {/* Debt */}
                <View style={{ flex: 1, alignItems: "flex-end" }}>
                  {c.debt > 0 ? (
                    <TouchableOpacity onPress={() => { setDebtModal(c); setDebtAmount(""); }}>
                      <Text style={styles.debtValue}>R$ {c.debt.toFixed(2).replace(".", ",")}</Text>
                    </TouchableOpacity>
                  ) : (
                    <Text style={styles.noDebt}>—</Text>
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

      </ScrollView>

      {/* New/Edit Modal */}
      <Modal visible={modal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>{editClient ? "Editar Cliente" : "Novo Cliente"}</Text>
            <TextInput style={styles.input} placeholder="Nome completo" value={name} onChangeText={setName} />
            <TextInput style={styles.input} placeholder="Telefone" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModal(false)}>
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={saveClient}>
                <Text style={styles.confirmBtnText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Pay debt modal */}
      <Modal visible={!!debtModal} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Registrar Pagamento</Text>
            <Text style={styles.modalSub}>{debtModal?.name} · Deve R$ {debtModal?.debt.toFixed(2)}</Text>
            <TextInput style={styles.input} placeholder="Valor pago (R$)" keyboardType="decimal-pad" value={debtAmount} onChangeText={setDebtAmount} autoFocus />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setDebtModal(null)}>
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={payDebt}>
                <Text style={styles.confirmBtnText}>Confirmar</Text>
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
  pageCategory: { fontSize: 11, fontWeight: "700", color: C.textSub, letterSpacing: 1, marginBottom: 2 },
  pageTitle: { fontSize: 22, fontWeight: "800", color: C.text },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.card,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: C.border,
    shadowColor: C.shadow,
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 1,
  },
  searchInput: { flex: 1, fontSize: 14, color: C.text },
  summaryCard: {
    backgroundColor: C.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    shadowColor: C.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  summaryLabel: { fontSize: 13, color: C.textSub, fontWeight: "600" },
  summaryIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  summaryValue: { fontSize: 22, fontWeight: "800", color: C.text },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1.5,
    borderColor: C.primary,
    borderRadius: 12,
    paddingVertical: 11,
    marginBottom: 20,
    backgroundColor: C.primaryLight,
  },
  addBtnText: { fontSize: 14, fontWeight: "700", color: C.primary },
  tableHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  tableHeaderText: { fontSize: 14, fontWeight: "700", color: C.text },
  verTodos: { fontSize: 13, color: C.primary, fontWeight: "600" },
  table: {
    backgroundColor: C.card,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: C.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
  },
  colHeader: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: C.bg,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  colText: { fontSize: 10, fontWeight: "700", color: C.textSub, letterSpacing: 0.5 },
  tableRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14 },
  tableRowBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  clientCell: { flexDirection: "row", alignItems: "center", gap: 10 },
  avatar: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 13, fontWeight: "800", color: "#fff" },
  clientName: { fontSize: 13, fontWeight: "700", color: C.text },
  clientPhone: { fontSize: 11, color: C.textSub, marginTop: 1 },
  statusBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, alignItems: "center" },
  statusText: { fontSize: 9, fontWeight: "800", textAlign: "center", lineHeight: 12 },
  debtValue: { fontSize: 13, fontWeight: "800", color: C.primary },
  noDebt: { fontSize: 14, color: C.textSub },
  emptyRow: { padding: 24, alignItems: "center" },
  emptyText: { fontSize: 14, color: C.textSub },
  overlay: { flex: 1, backgroundColor: "rgba(26,26,46,0.5)", justifyContent: "flex-end" },
  modalBox: { backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: "800", color: C.text, marginBottom: 4 },
  modalSub: { fontSize: 13, color: C.textSub, marginBottom: 16 },
  input: { backgroundColor: C.bg, borderRadius: 12, padding: 14, fontSize: 15, marginBottom: 12, borderWidth: 1.5, borderColor: C.border, color: C.text },
  modalBtns: { flexDirection: "row", gap: 10, marginTop: 4 },
  cancelBtn: { flex: 1, borderRadius: 12, padding: 14, alignItems: "center", borderWidth: 1.5, borderColor: C.border },
  cancelBtnText: { fontSize: 14, fontWeight: "700", color: C.textSub },
  confirmBtn: { flex: 1, borderRadius: 12, padding: 14, alignItems: "center", backgroundColor: C.primary },
  confirmBtnText: { fontSize: 14, fontWeight: "700", color: "#fff" },
});
