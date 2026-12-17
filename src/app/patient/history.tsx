import { useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { Clock, FileText, Mic, Play, User } from "lucide-react-native";
import {
    ActivityIndicator,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { getJournalEntries, JournalEntry } from "@/services/journal-service";

export default function PatientHistoryScreen() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["journal-entries"],
    queryFn: getJournalEntries,
  });

  const entries = [...(data ?? [])].sort(
    (a, b) =>
      new Date(b.date_created).getTime() - new Date(a.date_created).getTime(),
  );

  return (
    <View className="flex-1 bg-[#FCF3FB] px-6 pt-8">
      <Text className="text-2xl font-bold text-[#241744]">Seus relatos</Text>

      <Text className="mt-2 text-sm text-[#6F527D]">
        {entries.length} relatos enviados
      </Text>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#9B5FD3" />
          <Text className="mt-3 text-[#6F527D]">Carregando relatos...</Text>
        </View>
      ) : null}

      {isError ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-center text-[#6F527D]">
            Não foi possível carregar seus relatos.
          </Text>
        </View>
      ) : null}

      {!isLoading && !isError ? (
        <ScrollView
          className="mt-5 flex-1"
          showsVerticalScrollIndicator={false}
        >
          <View className="gap-4 pb-28">
            {entries.map((entry) => (
              <JournalCard key={entry.id} entry={entry} />
            ))}
          </View>
        </ScrollView>
      ) : null}

      <View className="absolute bottom-4 left-6 right-6 h-16 flex-row items-center justify-around rounded-full border border-[#E8D9EA] bg-white">
        <TouchableOpacity
          onPress={() => router.replace("/patient/home")}
          className="items-center"
        >
          <FileText size={20} color="#6F527D" />
          <Text className="mt-1 text-[10px] text-[#6F527D]">Relato</Text>
        </TouchableOpacity>

        <TouchableOpacity className="h-12 w-16 items-center justify-center rounded-full bg-[#9B5FD3]">
          <Clock size={20} color="#FFFFFF" />
          <Text className="mt-1 text-[10px] font-bold text-white">
            Histórico
          </Text>
        </TouchableOpacity>

        <TouchableOpacity className="items-center">
          <User size={20} color="#6F527D" />
          <Text className="mt-1 text-[10px] text-[#6F527D]">Perfil</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function JournalCard({ entry }: { entry: JournalEntry }) {
  const isAudio = entry.source_type === "audio";

  return (
    <View className="rounded-3xl border border-[#E8D9EA] bg-white p-4">
      <View className="flex-row items-center justify-between">
        <Text className="text-sm text-[#4F3563]">
          {formatDate(entry.date_created)}
        </Text>

        <View className="flex-row items-center gap-1 rounded-full bg-[#FCE8F5] px-3 py-1">
          {isAudio ? (
            <Mic size={12} color="#9B5FD3" />
          ) : (
            <FileText size={12} color="#9B5FD3" />
          )}

          <Text className="text-xs text-[#9B5FD3]">
            {isAudio ? "Áudio" : "Texto"}
          </Text>
        </View>
      </View>

      {isAudio ? (
        <View className="mt-4 flex-row items-center gap-3 rounded-full bg-[#FCF3FB] p-3">
          <View className="h-10 w-10 items-center justify-center rounded-full bg-[#9B5FD3]">
            <Play size={18} color="#FFFFFF" fill="#FFFFFF" />
          </View>

          <View className="flex-1 flex-row items-center justify-between">
            {Array.from({ length: 16 }).map((_, index) => (
              <View
                key={index}
                className="w-2 rounded-full bg-[#C8A3E5]"
                style={{
                  height: index % 3 === 0 ? 18 : index % 2 === 0 ? 12 : 7,
                }}
              />
            ))}
          </View>
        </View>
      ) : null}

      <Text className="mt-4 text-base leading-6 text-[#241744]">
        "{truncate(entry.content.trim())}"
      </Text>
    </View>
  );
}

function truncate(value: string) {
  if (value.length <= 95) {
    return value;
  }

  return `${value.slice(0, 95)}...`;
}

function formatDate(value: string) {
  const date = new Date(value);

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
