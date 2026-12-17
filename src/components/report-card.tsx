import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { ChevronDown, ChevronUp, Mic, FileText } from "lucide-react-native";
import type { JournalEntry } from "@/services/journal-service";
import type { Analysis } from "@/services/patients";
import { Card, Title, Body, purple } from "./ui";

const labels: Partial<Record<keyof Analysis, string>> = {
  summary: "Resumo",
  main_emotion: "Emoção principal",
  intensity: "Intensidade",
  trigger: "Gatilho",
  cognitive_patterns: "Padrões cognitivos",
  behavior: "Comportamento",
  clinical_notes: "Observações",
  suggested_focus: "Possível foco da sessão",
};
export function ReportCard({
  entry,
  analysis,
}: {
  entry: JournalEntry;
  analysis?: Analysis | null;
}) {
  const [open, setOpen] = useState(false);
  const audio = entry.source_type === "audio";
  const Icon = audio ? Mic : FileText;
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <Card>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        className="gap-3"
      >
        <View className="flex-row items-center gap-2">
          <Icon size={16} color={purple} />
          <Text className="font-semibold text-[#773B9F]">
            {audio ? "Transcrição" : "Texto"}
          </Text>
          <Text className="flex-1 text-right text-xs text-[#6F527D]">
            {new Date(entry.date_created).toLocaleString("pt-BR", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
        <Text
          className="text-base leading-6 text-[#241744]"
          numberOfLines={open ? undefined : 3}
        >
          {entry.content}
        </Text>
        <View className="flex-row items-center justify-between">
          <Text className="font-semibold text-[#773B9F]">
            {open
              ? "Recolher"
              : analysis
                ? "Ver relato e análise"
                : "Ver relato completo"}
          </Text>
          <Chevron size={19} color={purple} />
        </View>
      </TouchableOpacity>
      {open && analysis === null && (
        <Body>Análise indisponível para este relato.</Body>
      )}
      {open && analysis && (
        <View className="gap-3 border-t border-[#E8D9EA] pt-4">
          <Title>Análise por IA</Title>
          {(Object.keys(labels) as (keyof Analysis)[]).map((k) =>
            analysis[k] ? (
              <View key={k}>
                <Text className="text-[#4F3563] font-bold">{labels[k]}</Text>
                <Body>{analysis[k]}</Body>
              </View>
            ) : null,
          )}
        </View>
      )}
    </Card>
  );
}
