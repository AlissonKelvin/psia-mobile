import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import {
  getOverview,
  getReports,
  getSummary,
  patientsQuery,
  Report,
} from "@/services/patients";
import {
  Body,
  Button,
  Card,
  Feedback,
  Heading,
  Page,
  Title,
  purple,
} from "@/components/ui";
import { ReportCard } from "@/components/report-card";

export default function Patient() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const patients = useQuery(patientsQuery);
  const patient = patients.data?.find((p) => p.id === id);
  const [summary, setSummary] = useState(false);
  const reports = useQuery({
    queryKey: ["reports", id],
    queryFn: ({ signal }) => getReports(id, signal),
    enabled: !!patient,
    retry: 1,
  });
  function refresh() {
    void patients.refetch();
    if (patient) void reports.refetch();
  }
  return (
    <Page refresh={refresh} refreshing={reports.isRefetching}>
      <Heading
        back
        title={patient?.name ?? "Paciente"}
        subtitle={patient?.email}
      />
      <Feedback
        loading={patients.isPending}
        failed={patients.isError}
        retry={patients.refetch}
      />
      {!patient && patients.isSuccess && (
        <Body>Paciente não encontrado nesta conta.</Body>
      )}
      {patient && (
        <>
          <View className="flex-row gap-2">
            {["Relatos", "Pré-sessão"].map((label, i) => (
              <View key={label} className="flex-1">
                <Button
                  label={label}
                  secondary={summary !== (i === 1)}
                  onPress={() => setSummary(i === 1)}
                />
              </View>
            ))}
          </View>
          <Feedback
            loading={reports.isPending}
            failed={reports.isError}
            retry={reports.refetch}
          />
          {reports.data &&
            (!reports.data.length ? (
              <Card>
                <Body>Este paciente ainda não enviou relatos.</Body>
              </Card>
            ) : (
              <>
                <Body>
                  Revise as sugestões de IA com base nos relatos originais.
                </Body>
                {summary ? (
                  <Preparation
                    key={id + reports.dataUpdatedAt}
                    id={id}
                    reports={reports.data}
                  />
                ) : (
                  <>
                    <Title>Histórico · {reports.data.length}</Title>
                    {reports.data.map((entry) => (
                      <ReportCard
                        key={entry.id}
                        entry={entry}
                        analysis={entry.analysis}
                      />
                    ))}
                  </>
                )}
              </>
            ))}
        </>
      )}
    </Page>
  );
}
function Preparation({ id, reports }: { id: string; reports: Report[] }) {
  const [days, setDays] = useState(7);
  const overview = useQuery({
    queryKey: ["overview", id],
    queryFn: ({ signal }) => getOverview(id, signal),
    retry: 1,
  });
  const count = reports.filter(
    (r) =>
      r.analysis && Date.parse(r.date_created) >= Date.now() - days * 86400000,
  ).length;
  const summary = useQuery({
    queryKey: [
      "summary",
      id,
      days,
      reports.map((r) => (r.analysis ? r.id : null)),
    ],
    queryFn: ({ signal }) => getSummary(id, days, signal),
    enabled: false,
    retry: false,
    gcTime: 0,
  });
  const data = overview.data;
  return (
    <>
      <Card>
        <Title>Resumo por IA</Title>
        <Body>Usa apenas relatos já analisados dos últimos dias.</Body>
        <View className="flex-row gap-2">
          {[7, 14, 30].map((n) => (
            <TouchableOpacity
              key={n}
              accessibilityRole="button"
              accessibilityState={{ selected: days === n }}
              disabled={summary.isFetching}
              onPress={() => setDays(n)}
              style={{ backgroundColor: days === n ? purple : "#F6E9FA" }}
              className="flex-1 py-3 items-center rounded-full"
            >
              <Text
                style={{
                  color: days === n ? "white" : purple,
                  fontWeight: "600",
                }}
              >
                {n} dias
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {count ? (
          <>
            <Body>
              {count === 1
                ? "1 relato analisado"
                : count + " relatos analisados"}
            </Body>
            {!!summary.data && (
              <Text className="text-base leading-6 text-[#241744]">
                {summary.data}
              </Text>
            )}
            {summary.isError && (
              <Body>Não foi possível gerar o resumo. Tente novamente.</Body>
            )}
            <Button
              label={summary.data ? "Gerar novamente" : "Gerar resumo"}
              onPress={() => summary.refetch()}
              busy={summary.isFetching}
            />
          </>
        ) : (
          <Body>Nenhum relato analisado nesse período.</Body>
        )}
      </Card>
      <Title>Visão geral · todo o histórico</Title>
      <Feedback
        loading={overview.isPending}
        failed={overview.isError}
        retry={overview.refetch}
      />
      {data && (
        <Card>
          {Object.entries({
            Emoções: data.main_emotions,
            Gatilhos: data.triggers,
            "Padrões cognitivos": data.cognitive_patterns,
            "Possíveis focos": data.suggested_focus,
          }).map(([label, items]) => (
            <View key={label}>
              <Title>{label}</Title>
              <Body>{items.join("  ·  ") || "Sem informações"}</Body>
            </View>
          ))}
        </Card>
      )}
    </>
  );
}
