import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { QueryProvider } from "@/providers/query-provider";
import { SessionProvider, useSession } from "@/providers/session";

function Routes() {
  const { user } = useSession();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#FCF3FB" },
      }}
    >
      <Stack.Protected guard={!user}>
        <Stack.Screen name="index" />
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/register-psychologist" />
      </Stack.Protected>
      <Stack.Protected guard={user?.role === "psychologist"}>
        <Stack.Screen name="psychologist/home" />
        <Stack.Screen name="psychologist/new-patient" />
        <Stack.Screen name="psychologist/patient" />
      </Stack.Protected>
      <Stack.Protected guard={user?.role === "patient"}>
        <Stack.Screen name="patient/home" />
        <Stack.Screen name="patient/history" />
      </Stack.Protected>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="profile" />
      </Stack.Protected>
    </Stack>
  );
}
export default function RootLayout() {
  return (
    <QueryProvider>
      <SessionProvider>
        <StatusBar style="dark" />
        <Routes />
      </SessionProvider>
    </QueryProvider>
  );
}
