import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { C } from "../../context/AppContext";
import { StyleSheet, View } from "react-native";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.primary,
        tabBarInactiveTintColor: C.textSub,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Início", tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} /> }} />
      <Tabs.Screen name="producao" options={{ title: "Produção", tabBarIcon: ({ color, size }) => <Ionicons name="cafe-outline" size={size} color={color} /> }} />
      <Tabs.Screen name="vendas" options={{ title: "Vendas", tabBarIcon: ({ color, size }) => <Ionicons name="pricetag-outline" size={size} color={color} /> }} />
      <Tabs.Screen name="clientes" options={{ title: "Clientes", tabBarIcon: ({ color, size, focused }) => (
        <View style={focused ? styles.activeIcon : null}>
          <Ionicons name="people-outline" size={size} color={color} />
        </View>
      )}} />
      <Tabs.Screen name="financeiro" options={{ title: "Finanças", tabBarIcon: ({ color, size }) => <Ionicons name="bar-chart-outline" size={size} color={color} /> }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: C.navBg,
    borderTopColor: C.border,
    borderTopWidth: 1,
    height: 68,
    paddingBottom: 10,
    paddingTop: 8,
    shadowColor: C.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
  tabLabel: { fontSize: 10, fontWeight: "600" },
  tabItem: { paddingTop: 2 },
  activeIcon: {
    backgroundColor: C.primaryLight,
    borderRadius: 12,
    padding: 4,
  },
});
