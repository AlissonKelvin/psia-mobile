import { useState } from "react";
import { Text } from "react-native";
import { router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { z } from "zod";
import { useSession } from "@/providers/session";
import { api, message } from "@/services/api";
import { Patient } from "@/services/patients";
import { Page, Heading, Button, Field, Body } from "./ui";

export function AccountForm({
  mode,
}: {
  mode: "login" | "psychologist" | "patient";
}) {
  const login = mode === "login",
    patient = mode === "patient";
  const { signIn } = useSession();
  const cache = useQueryClient();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(false);
  async function submit() {
    if (busy) return;
    const address = email.trim();
    if (!login && !name.trim()) return setError("Informe o nome completo.");
    if (!z.email().safeParse(address).success)
      return setError("Digite um e-mail válido.");
    if (!password) return setError("Informe a senha.");
    if (!login && password.length < 8)
      return setError("Use pelo menos 8 caracteres na senha.");
    if (!login && confirm !== password)
      return setError("As senhas precisam ser iguais.");
    setError("");
    setBusy(true);
    try {
      if (login) {
        await signIn(address, password);
        return;
      }
      const fields = { name: name.trim(), email: address, password };
      if (patient) {
        const { data } = await api.post<Patient>("/patients/", fields);
        await cache.invalidateQueries({
          queryKey: ["patients"],
          refetchType: "none",
        });
        router.replace({
          pathname: "/psychologist/patient",
          params: { id: data.id },
        });
      } else {
        await api.post("/users/", { ...fields, role: "psychologist" });
        setPassword("");
        setConfirm("");
        setCreated(true);
      }
    } catch (e) {
      const status = axios.isAxiosError(e) ? e.response?.status : undefined;
      setError(
        message(
          e,
          login
            ? status === 401
              ? "E-mail ou senha incorretos."
              : "Não foi possível entrar."
            : status === 409 || status === 400
              ? "Este e-mail já está cadastrado."
              : "Não foi possível concluir o cadastro.",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  if (created)
    return (
      <Page>
        <Heading
          title="Conta criada"
          subtitle="Entre com seu e-mail e senha para cadastrar o primeiro paciente."
        />
        <Button
          label="Ir para o login"
          onPress={() => router.replace("/auth/login")}
        />
      </Page>
    );
  return (
    <Page>
      <Heading
        back
        title={
          login
            ? "Entrar"
            : patient
              ? "Novo paciente"
              : "Criar conta de psicóloga"
        }
        subtitle={
          login
            ? "Use a conta da psicóloga ou do paciente."
            : patient
              ? "O paciente ficará vinculado à sua conta."
              : "Use seu e-mail profissional para acessar os relatos."
        }
      />
      {!login && (
        <Field
          label="Nome completo"
          autoCapitalize="words"
          value={name}
          onChangeText={setName}
        />
      )}
      <Field
        label="E-mail"
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        value={email}
        onChangeText={setEmail}
      />
      <Field
        label="Senha"
        secureTextEntry
        autoComplete={login ? "current-password" : "new-password"}
        placeholder={login ? "Sua senha" : "Pelo menos 8 caracteres"}
        value={password}
        onChangeText={setPassword}
        onSubmitEditing={login ? submit : undefined}
      />
      {!login && (
        <Field
          label="Confirmar senha"
          secureTextEntry
          value={confirm}
          onChangeText={setConfirm}
          onSubmitEditing={submit}
        />
      )}
      {patient && (
        <Body>
          Combine a entrega das credenciais em um canal privado. O app não envia
          convite por e-mail.
        </Body>
      )}
      {!!error && (
        <Text accessibilityRole="alert" className="text-red-800">
          {error}
        </Text>
      )}
      <Button
        label={
          login ? "Entrar" : patient ? "Cadastrar paciente" : "Criar conta"
        }
        onPress={submit}
        busy={busy}
      />
      {login && (
        <Button
          label="Criar conta de psicóloga"
          secondary
          disabled={busy}
          onPress={() => router.replace("/auth/register-psychologist")}
        />
      )}
    </Page>
  );
}
