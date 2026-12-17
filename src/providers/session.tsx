import { api, message, setToken } from "@/services/api";
import { restoreToken, storeToken } from "@/storage/auth-storage";
import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { ActivityIndicator, View } from "react-native";
import axios from "axios";

type Account = {
  id: string;
  name: string;
  email: string;
  role: "psychologist" | "patient";
};
type Session = {
  user: Account | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  notice: string;
};
const Context = createContext<Session | null>(null);
export function useSession() {
  const value = useContext(Context);
  if (!value) throw new Error("Sessão indisponível");
  return value;
}
async function identify(token: string) {
  const { data } = await api.get<Account>("/auth/me", {
    headers: { Authorization: "Bearer " + token },
    timeout: 15000,
  });
  if (!["psychologist", "patient"].includes(data.role))
    throw new Error("Perfil inválido");
  return data;
}
export function SessionProvider({ children }: { children: ReactNode }) {
  const cache = useQueryClient();
  const [user, setUser] = useState<Account | null>(null);
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  const signOut = useCallback(
    async (expired = false) => {
      setToken(null);
      cache.clear();
      setUser(null);
      setNotice(expired ? "Sua sessão expirou. Entre novamente." : "");
      try {
        await storeToken(null);
      } catch {
        setNotice(
          "Falha ao apagar a sessão do aparelho. Limpe os dados do aplicativo.",
        );
      }
    },
    [cache],
  );
  useEffect(() => {
    let active = true;
    async function restore() {
      try {
        const token = await restoreToken();
        if (!token) return;
        const account = await identify(token);
        if (active) {
          setToken(token);
          setUser(account);
        }
      } catch (error) {
        if (!active) return;
        if (axios.isAxiosError(error) && error.response?.status === 401)
          await signOut(true);
        else
          setNotice(
            message(
              error,
              "Não foi possível restaurar sua sessão. Entre novamente.",
            ),
          );
      } finally {
        if (active) setReady(true);
      }
    }
    void restore();
    const interceptor = api.interceptors.response.use(undefined, (error) => {
      const auth = error.config?.headers?.Authorization;
      if (
        error.response?.status === 401 &&
        auth &&
        auth === api.defaults.headers.common.Authorization
      )
        void signOut(true);
      return Promise.reject(error);
    });
    return () => {
      active = false;
      api.interceptors.response.eject(interceptor);
    };
  }, [signOut]);
  async function signIn(email: string, password: string) {
    const { data } = await api.post<{ access_token: string }>(
      "/auth/login",
      { email, password },
      { timeout: 15000 },
    );
    const account = await identify(data.access_token);
    await storeToken(data.access_token);
    setToken(data.access_token);
    setNotice("");
    setUser(account);
  }
  if (!ready)
    return (
      <View className="flex-1 items-center justify-center bg-[#FCF3FB]">
        <ActivityIndicator color="#7937AF" />
      </View>
    );
  return (
    <Context.Provider
      value={{ user, signIn, signOut: () => signOut(), notice }}
    >
      {children}
    </Context.Provider>
  );
}
