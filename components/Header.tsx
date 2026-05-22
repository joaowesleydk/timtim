import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { C, useApp } from "../context/AppContext";

export default function Header() {
  const { state } = useApp();
  const router = useRouter();
  const initial = state.userName?.[0]?.toUpperCase() ?? "U";

  return (
    <View style={styles.header}>
      <View style={styles.logoRow}>
        <Ionicons name="scale-outline" size={20} color={C.primary} />
        <Text style={styles.logoText}>TimTim</Text>
      </View>
      <View style={styles.right}>
        <TouchableOpacity style={styles.iconBtn}>
          <Ionicons name="notifications-outline" size={22} color={C.text} />
          <View style={styles.notifDot} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.avatar} onPress={() => router.push("/perfil")}>
          <Text style={styles.avatarText}>{initial}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 14,
    backgroundColor: C.card,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  logoText: { fontSize: 20, fontWeight: "800", color: C.text },
  right: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconBtn: { position: "relative" },
  notifDot: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.primary,
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 15, fontWeight: "800", color: "#fff" },
});
