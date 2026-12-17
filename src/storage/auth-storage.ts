import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const key = "psia.token";
export async function restoreToken() {
  await AsyncStorage.multiRemove(["@psia:token", "@psia:user"]);
  if (Platform.OS === "web") return null;
  return SecureStore.getItemAsync(key);
}
export async function storeToken(token: string | null) {
  if (Platform.OS === "web") return;
  if (token) await SecureStore.setItemAsync(key, token);
  else await SecureStore.deleteItemAsync(key);
}
