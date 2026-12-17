import { useQuery } from "@tanstack/react-query";
import { getJournalEntries } from "@/services/journal-service";
import {
  Page,
  PatientNav,
  Heading,
  Card,
  Body,
  Feedback,
} from "@/components/ui";
import { ReportCard } from "@/components/report-card";

export default function History() {
  const query = useQuery({
    queryKey: ["journal-entries"],
    queryFn: getJournalEntries,
    retry: 1,
  });
  const entries = [...(query.data ?? [])].sort(
    (a, b) => Date.parse(b.date_created) - Date.parse(a.date_created),
  );
  return (
    <Page
      footer={<PatientNav history />}
      refresh={query.refetch}
      refreshing={query.isRefetching}
    >
      <Heading
        title="Seus relatos"
        subtitle="Toque em um relato para ler o texto ou a transcrição completa."
      />
      <Feedback
        loading={query.isPending}
        failed={query.isError}
        retry={query.refetch}
      />
      {query.isSuccess && !entries.length && (
        <Card>
          <Body>
            Você ainda não enviou relatos. Toque em Relato para começar.
          </Body>
        </Card>
      )}
      {entries.map((entry) => (
        <ReportCard key={entry.id} entry={entry} />
      ))}
    </Page>
  );
}
