import axios from "axios";

export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 90000,
});
export function setToken(token: string | null) {
  if (token) api.defaults.headers.common.Authorization = "Bearer " + token;
  else delete api.defaults.headers.common.Authorization;
}
export function message(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED")
      return "O servidor demorou para responder. Confira a conexão e tente novamente.";
    if (!error.response)
      return "Sem resposta do servidor. Confira a conexão e tente novamente.";
    if (error.response.status === 422)
      return "Confira os dados informados, incluindo o e-mail.";
  }
  return fallback;
}
