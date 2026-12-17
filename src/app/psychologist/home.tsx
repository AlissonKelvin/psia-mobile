import { useState } from "react";
import { router } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { TouchableOpacity, Text, View } from "react-native";
import { ChevronRight } from "lucide-react-native";
import {
  Body,
  Button,
  Card,
  Feedback,
  Field,
  Heading,
  Page,
  Title,
  purple,
} from "@/components/ui";
import { patientsQuery } from "@/services/patients";
import { useSession } from "@/providers/session";

function normalize(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
export default function Home() {
  const { user } = useSession();
  const [term, setTerm] = useState("");
  const query = useQuery(patientsQuery);
  const patients = (query.data ?? [])
    .filter((p) =>
      normalize(p.name + " " + p.email).includes(normalize(term.trim())),
    )
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  return (
    <Page refresh={query.refetch} refreshing={query.isRefetching}>
      <Heading
        title={"Olá, " + user?.name.trim().split(/\s+/)[0]}
        profile
        subtitle="Escolha um paciente para revisar os relatos e preparar a próxima sessão."
      />
      <Button
        label="Cadastrar paciente"
        onPress={() => router.push("/psychologist/new-patient")}
      />
      <Title>Meus pacientes {query.data && "· " + query.data.length}</Title>
      {!!query.data?.length && (
        <Field
          label="Buscar paciente"
          placeholder="Nome ou e-mail"
          value={term}
          onChangeText={setTerm}
        />
      )}
      <Feedback
        loading={query.isPending}
        failed={query.isError}
        retry={query.refetch}
      />
      {query.isSuccess && !patients.length && (
        <Card>
          <Body>
            {query.data.length
              ? "Nenhum paciente encontrado. Tente outra busca."
              : "Cadastre seu primeiro paciente para acompanhar os relatos aqui."}
          </Body>
        </Card>
      )}
      {patients.map((p) => (
        <TouchableOpacity
          accessibilityRole="button"
          key={p.id}
          onPress={() =>
            router.push({
              pathname: "/psychologist/patient",
              params: { id: p.id },
            })
          }
          className="bg-white border border-[#E8D9EA] rounded-3xl p-4 flex-row items-center gap-3"
        >
          <View className="rounded-full w-12 h-12 bg-[#F6E9FA] items-center justify-center">
            <Text className="text-lg font-bold text-[#773B9F]">
              {p.name.trim().slice(0, 1).toUpperCase()}
            </Text>
          </View>
          <View className="flex-1">
            <Title>{p.name}</Title>
            <Text className="text-sm text-[#6F527D]">{p.email}</Text>
          </View>
          <ChevronRight size={20} color={purple} />
        </TouchableOpacity>
      ))}
    </Page>
  );
}
