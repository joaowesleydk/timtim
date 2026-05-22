import { Stack, useRouter, useSegments } from "expo-router";
import { AppProvider, useApp } from "../context/AppContext";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";

function AuthGate() {
  const { state } = useApp();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const inTabs = segments[0] === "(tabs)";
    const isAuthScreen = segments[0] === "login" || segments[0] === "register";
    const isProtectedScreen = segments[0] === "perfil";
    if (!state.isLoggedIn && (inTabs || isProtectedScreen)) {
      router.replace("/register");
    } else if (state.isLoggedIn && isAuthScreen) {
      router.replace("/(tabs)");
    }
  }, [state.isLoggedIn, segments]);

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <AppProvider>
      <StatusBar style="dark" />
      <AuthGate />
    </AppProvider>
  );
}
