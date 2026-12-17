import { api } from "./api";
import type { JournalEntry } from "./journal-service";
export type Patient = {
  id: string;
  name: string;
  email: string;
  date_created: string;
};
export type Analysis = {
  summary: string;
  main_emotion: string;
  trigger: string | null;
  intensity: string | null;
  cognitive_patterns: string | null;
  behavior: string | null;
  clinical_notes: string | null;
  suggested_focus: string | null;
};
export type Report = JournalEntry & { analysis: Analysis | null };
export type Overview = {
  total_entries: number;
  main_emotions: string[];
  triggers: string[];
  cognitive_patterns: string[];
  suggested_focus: string[];
};
export const patientsQuery = {
  queryKey: ["patients"],
  queryFn: async ({ signal }: { signal: AbortSignal }) =>
    (await api.get<{ patients: Patient[] }>("/patients/", { signal })).data
      .patients,
  retry: 1,
};
export async function getReports(id: string, signal: AbortSignal) {
  return (
    await api.get<{ journal_entries: Report[] }>(
      "/journal-entries/patient/" + encodeURIComponent(id),
      { signal },
    )
  ).data.journal_entries;
}
export async function getOverview(id: string, signal: AbortSignal) {
  return (
    await api.get<Overview>(
      "/patients/" + encodeURIComponent(id) + "/session-summary",
      { signal },
    )
  ).data;
}
export async function getSummary(
  id: string,
  days: number,
  signal: AbortSignal,
) {
  return (
    await api.get<{ summary: string }>(
      "/patients/" + encodeURIComponent(id) + "/session-ai-summary",
      { params: { days }, signal },
    )
  ).data.summary;
}
