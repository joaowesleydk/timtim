import { useState } from "react";
import { Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Header from "../../components/Header";
import { useApp, today, uid, C, Order } from "../../context/AppContext";

const PAYMENT_METHODS: { key: Order["paymentMethod"]; label: string; icon: string }[] = [
  { key: "pix", label: "Pix", icon: "qr-code-outline" },
  { key: "card", label: "Cartão", icon: "card-outline" },
  { key: "cash", label: "Dinheiro", icon: "cash-outline" },
  { key: "pending", label: "Fiado", icon: "time-outline" },
];

type CartItem = { flavorId: string; qty: number; price: number };

export default function VendasScreen() {
  const { state, dispatch } = useApp();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [payment, setPayment] = useState<Order["paymentMethod"]>("pix");
  const [clientId, setClientId] = useState("");
  const [qtyModal, setQtyModal] = useState<string | null>(null);
  const [qtyInput, setQtyInput] = useState("1");
  const [clientModal, setClientModal] = useState(false);

  const todayStr = today();
  const todayOrders = state.orders.filter(o => o.date === todayStr);
  const todayRevenue = todayOrders.reduce((s, o) => s + o.total, 0);
  const cartTotal = cart.reduce((s, i) => s + i.qty * i.price, 0);
  const lowStock = state.flavors.filter(f => f.stock <= 5);

  function addToCart(flavorId: string) { setQtyModal(flavorId); setQtyInput("1"); }

  function confirmQty() {
    const qty = Number(qtyInput);
    if (!qtyModal || isNaN(qty) || qty <= 0) { setQtyModal(null); return; }
    const fl = state.flavors.find(f => f.id === qtyModal)!;
    setCart(prev => {
      const ex = prev.find(i => i.flavorId === qtyModal);
      if (ex) return prev.map(i => i.flavorId === qtyModal ? { ...i, qty: i.qty + qty } : i);
      return [...prev, { flavorId: qtyModal, qty, price: fl.salePrice }];
    });
    setQtyModal(null);
  }

  function finalizeSale() {
    if (cart.length === 0) { Alert.alert("Adicione pelo menos um produto."); return; }
    if (payment === "pending" && !clientId) { setClientModal(true); return; }
    confirmSale(clientId);
  }

  function confirmSale(cId: string) {
    const order: Order = { id: uid(), clientId: cId, date: todayStr, items: cart, paymentMethod: payment, status: "done", total: cartTotal };
    dispatch({ type: "ADD_ORDER", payload: order });
    cart.forEach(item => {
      const fl = state.flavors.find(f => f.id === item.flavorId);
      if (fl) dispatch({ type: "UPDATE_FLAVOR", payload: { ...fl, stock: Math.max(0, fl.stock - item.qty) } });
    });
    if (payment === "pending" && cId) {
      const client = state.clients.find(c => c.id === cId);
      if (client) dispatch({ type: "UPDATE_CLIENT", payload: { ...client, debt: client.debt + cartTotal } });
    }
    setCart([]); setClientId(""); setPayment("pix");
    Alert.alert("✅ Venda registrada!", `Total: R$ ${cartTotal.toFixed(2)}`);
  }

  return (
    <View style={styles.screen}>
      <Header />
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        <View style={styles.pageHeader}>
          <Text style={styles.pageCategory}>PONTO DE VENDA</Text>
          <Text style={styles.pageTitle}>Vendas</Text>
        </View>

        {lowStock.length > 0 && (
          <View style={styles.alertBanner}>
            <Ionicons name="warning-outline" size={16} color="#92400E" />
            <Text style={styles.alertText}>Estoque crítico: {lowStock.map(f => f.name).join(", ")}</Text>
          </View>
        )}

        {/* Summary */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { borderTopColor: C.primary }]}>
            <Text style={styles.summaryValue}>{todayOrders.length}</Text>
            <Text style={styles.summaryLabel}>Vendas hoje</Text>
          </View>
          <View style={[styles.summaryCard, { borderTopColor: C.green }]}>
            <Text style={styles.summaryValue}>R$ {todayRevenue.toFixed(2)}</Text>
            <Text style={styles.summaryLabel}>Faturamento</Text>
          </View>
        </View>

        {/* Products */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Produtos</Text>
          {state.flavors.length === 0 && <Text style={styles.hint}>Cadastre produtos em Produção → Produtos.</Text>}
          {state.flavors.map(f => (
            <TouchableOpacity key={f.id} style={styles.productRow} onPress={() => addToCart(f.id)} disabled={f.stock === 0}>
              <View style={[styles.iconBox, { backgroundColor: f.stock === 0 ? C.border : C.primaryLight }]}>
                <Ionicons name="cafe-outline" size={18} color={f.stock === 0 ? C.textSub : C.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.productName, f.stock === 0 && { color: C.textSub }]}>{f.name}</Text>
                <Text style={styles.productDetail}>R$ {f.salePrice.toFixed(2)} · {f.stock} un em estoque</Text>
              </View>
              <View style={[styles.addBtn, { backgroundColor: f.stock === 0 ? C.border : C.primary }]}>
                <Ionicons name="add" size={18} color={f.stock === 0 ? C.textSub : "#fff"} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Cart */}
        {cart.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Carrinho</Text>
            {cart.map(item => {
              const fl = state.flavors.find(f => f.id === item.flavorId);
              return (
                <View key={item.flavorId} style={styles.cartRow}>
                  <Text style={styles.cartName}>{fl?.name}</Text>
                  <Text style={styles.cartQty}>{item.qty}×</Text>
                  <Text style={styles.cartPrice}>R$ {(item.qty * item.price).toFixed(2)}</Text>
                  <TouchableOpacity onPress={() => setCart(p => p.filter(i => i.flavorId !== item.flavorId))}>
                    <Ionicons name="close-circle" size={18} color={C.textSub} />
                  </TouchableOpacity>
                </View>
              );
            })}
            <View style={styles.cartTotalRow}>
              <Text style={styles.cartTotalLabel}>Total</Text>
              <Text style={styles.cartTotalValue}>R$ {cartTotal.toFixed(2)}</Text>
            </View>
          </View>
        )}

        {/* Payment */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Forma de Pagamento</Text>
          <View style={styles.paymentGrid}>
            {PAYMENT_METHODS.map(m => (
              <TouchableOpacity key={m.key} style={[styles.payBtn, payment === m.key && styles.payBtnActive]} onPress={() => setPayment(m.key)}>
                <Ionicons name={m.icon as any} size={20} color={payment === m.key ? C.primary : C.textSub} />
                <Text style={[styles.payBtnText, payment === m.key && styles.payBtnTextActive]}>{m.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity style={styles.finalizeBtn} onPress={finalizeSale}>
          <Text style={styles.finalizeBtnText}>Finalizar Venda · R$ {cartTotal.toFixed(2)}</Text>
        </TouchableOpacity>

        {/* Recent sales */}
        {todayOrders.length > 0 && (
          <View style={styles.table}>
            <View style={styles.tableHead}>
              <Text style={[styles.colText, { flex: 2 }]}>CLIENTE</Text>
              <Text style={[styles.colText, { flex: 1, textAlign: "center" }]}>PAGAMENTO</Text>
              <Text style={[styles.colText, { flex: 1, textAlign: "right" }]}>TOTAL</Text>
            </View>
            {todayOrders.map((o, i) => {
              const client = state.clients.find(c => c.id === o.clientId);
              const pm = PAYMENT_METHODS.find(m => m.key === o.paymentMethod);
              return (
                <View key={o.id} style={[styles.tableRow, i < todayOrders.length - 1 && styles.rowBorder]}>
                  <Text style={[styles.rowLabel, { flex: 2 }]}>{client?.name ?? "Avulso"}</Text>
                  <Text style={[styles.rowSub, { flex: 1, textAlign: "center" }]}>{pm?.label}</Text>
                  <Text style={[styles.rowValue, { flex: 1, textAlign: "right" }]}>R$ {o.total.toFixed(2)}</Text>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Qty Modal */}
      <Modal visible={!!qtyModal} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Quantidade</Text>
            <Text style={styles.modalSub}>{state.flavors.find(f => f.id === qtyModal)?.name}</Text>
            <TextInput style={[styles.input, { fontSize: 28, textAlign: "center", fontWeight: "800" }]} keyboardType="numeric" value={qtyInput} onChangeText={setQtyInput} autoFocus />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setQtyModal(null)}>
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={confirmQty}>
                <Text style={styles.confirmBtnText}>Adicionar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Client Modal */}
      <Modal visible={clientModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Selecionar Cliente</Text>
            <Text style={styles.modalSub}>Venda no fiado — selecione o cliente</Text>
            <ScrollView style={{ maxHeight: 280 }}>
              {state.clients.map(c => (
                <TouchableOpacity key={c.id} style={styles.clientOption} onPress={() => { setClientId(c.id); setClientModal(false); confirmSale(c.id); }}>
                  <Text style={styles.clientOptionName}>{c.name}</Text>
                  {c.debt > 0 && <Text style={styles.clientOptionDebt}>Deve R$ {c.debt.toFixed(2)}</Text>}
                </TouchableOpacity>
              ))}
              {state.clients.length === 0 && <Text style={styles.hint}>Nenhum cliente cadastrado.</Text>}
            </ScrollView>
            <TouchableOpacity style={[styles.cancelBtn, { marginTop: 12 }]} onPress={() => setClientModal(false)}>
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </TouchableOpacity>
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
  alertBanner: { backgroundColor: "#FEF3C7", borderRadius: 12, padding: 12, flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 14, borderLeftWidth: 3, borderLeftColor: "#F59E0B" },
  alertText: { fontSize: 13, color: "#92400E", fontWeight: "600", flex: 1 },
  summaryRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  summaryCard: { flex: 1, backgroundColor: C.card, borderRadius: 14, padding: 14, borderTopWidth: 3, shadowColor: C.shadow, shadowOpacity: 0.07, shadowRadius: 6, elevation: 1 },
  summaryValue: { fontSize: 18, fontWeight: "800", color: C.text },
  summaryLabel: { fontSize: 11, color: C.textSub, marginTop: 2 },
  card: { backgroundColor: C.card, borderRadius: 16, padding: 16, marginBottom: 14, shadowColor: C.shadow, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
  cardTitle: { fontSize: 14, fontWeight: "800", color: C.text, marginBottom: 14 },
  hint: { fontSize: 13, color: C.textSub, fontStyle: "italic" },
  iconBox: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  productRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border },
  productName: { fontSize: 14, fontWeight: "700", color: C.text },
  productDetail: { fontSize: 12, color: C.textSub, marginTop: 1 },
  addBtn: { width: 34, height: 34, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  cartRow: { flexDirection: "row", alignItems: "center", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.border, gap: 8 },
  cartName: { flex: 1, fontSize: 14, fontWeight: "600", color: C.text },
  cartQty: { fontSize: 13, color: C.textSub },
  cartPrice: { fontSize: 14, fontWeight: "700", color: C.green },
  cartTotalRow: { flexDirection: "row", justifyContent: "space-between", paddingTop: 10 },
  cartTotalLabel: { fontSize: 15, fontWeight: "800", color: C.text },
  cartTotalValue: { fontSize: 18, fontWeight: "800", color: C.primary },
  paymentGrid: { flexDirection: "row", gap: 8 },
  payBtn: { flex: 1, borderRadius: 12, padding: 10, alignItems: "center", backgroundColor: C.bg, borderWidth: 1.5, borderColor: C.border, gap: 4 },
  payBtnActive: { backgroundColor: C.primaryLight, borderColor: C.primary },
  payBtnText: { fontSize: 11, fontWeight: "700", color: C.textSub },
  payBtnTextActive: { color: C.primary },
  finalizeBtn: { backgroundColor: C.primary, borderRadius: 16, padding: 18, alignItems: "center", marginBottom: 16 },
  finalizeBtnText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  table: { backgroundColor: C.card, borderRadius: 16, overflow: "hidden", shadowColor: C.shadow, shadowOpacity: 0.07, shadowRadius: 8, elevation: 2 },
  tableHead: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 10, backgroundColor: C.bg, borderBottomWidth: 1, borderBottomColor: C.border },
  colText: { fontSize: 10, fontWeight: "700", color: C.textSub, letterSpacing: 0.5 },
  tableRow: { flexDirection: "row", paddingHorizontal: 16, paddingVertical: 12 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  rowLabel: { fontSize: 13, fontWeight: "600", color: C.text },
  rowSub: { fontSize: 12, color: C.textSub },
  rowValue: { fontSize: 13, fontWeight: "800", color: C.green },
  overlay: { flex: 1, backgroundColor: "rgba(26,26,46,0.5)", justifyContent: "center", alignItems: "center" },
  modalBox: { backgroundColor: C.card, borderRadius: 20, padding: 24, width: "88%" },
  modalTitle: { fontSize: 18, fontWeight: "800", color: C.text, marginBottom: 4 },
  modalSub: { fontSize: 13, color: C.textSub, marginBottom: 16 },
  input: { backgroundColor: C.bg, borderRadius: 12, padding: 14, fontSize: 15, marginBottom: 12, borderWidth: 1.5, borderColor: C.border, color: C.text },
  modalBtns: { flexDirection: "row", gap: 10 },
  cancelBtn: { flex: 1, borderRadius: 12, padding: 14, alignItems: "center", borderWidth: 1.5, borderColor: C.border },
  cancelBtnText: { fontSize: 14, fontWeight: "700", color: C.textSub },
  confirmBtn: { flex: 1, borderRadius: 12, padding: 14, alignItems: "center", backgroundColor: C.primary },
  confirmBtnText: { fontSize: 14, fontWeight: "700", color: "#fff" },
  clientOption: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.border },
  clientOptionName: { fontSize: 15, fontWeight: "700", color: C.text },
  clientOptionDebt: { fontSize: 12, color: C.red, marginTop: 2 },
});
