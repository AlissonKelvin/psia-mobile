import { Page, Heading, Card, Title, Body, Button } from "@/components/ui";
import { useSession } from "@/providers/session";
export default function Profile() {
  const { user, signOut } = useSession();
  return (
    <Page>
      <Heading back title="Meu perfil" />
      <Card>
        <Title>{user?.name}</Title>
        <Body>{user?.email}</Body>
        <Body>{user?.role === "patient" ? "Paciente" : "Psicóloga"}</Body>
      </Card>
      <Body>
        Ao sair, o aplicativo limpa os dados da sessão neste aparelho. Os
        relatos continuam salvos no servidor.
      </Body>
      <Button label="Sair da conta" onPress={signOut} />
    </Page>
  );
}
