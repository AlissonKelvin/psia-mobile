import { api } from "./api";
import { Platform } from "react-native";

export type JournalEntry = {
  id: string;
  patient_id: string;
  content: string;
  source_type: "text" | "audio";
  date_created: string;
  date_updated: string;
};

type JournalEntriesResponse = {
  journal_entries: JournalEntry[];
};

export async function createTextJournal(content: string) {
  const response = await api.post("/journal-entries/", {
    content,
    source_type: "text",
  });

  return response.data;
}

export async function createAudioJournal(audioUri: string) {
  const formData = new FormData();

  if (Platform.OS === "web") {
    const blob = await (await fetch(audioUri)).blob();
    formData.append(
      "audio",
      blob,
      blob.type.includes("mp4") ? "journal.m4a" : "journal.webm",
    );
  } else
    formData.append("audio", {
      uri: audioUri,
      name: "journal-audio.m4a",
      type: "audio/m4a",
    } as unknown as Blob);

  const response = await api.post("/journal-entries/audio", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
}

export async function getJournalEntries() {
  const response = await api.get<JournalEntriesResponse>("/journal-entries/");

  return response.data.journal_entries;
}
