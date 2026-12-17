import { router } from "expo-router";
import { ArrowLeft, UserRound, Clock3, PenLine } from "lucide-react-native";
import { ReactNode } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  TextInputProps,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSession } from "@/providers/session";

export const purple = "#773B9F";
export function Page({
  children,
  footer,
  refresh,
  refreshing = false,
}: {
  children: ReactNode;
  footer?: ReactNode;
  refresh?: () => void;
  refreshing?: boolean;
}) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FCF3FB" }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1 }}
          refreshControl={
            refresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={refresh}
                tintColor={purple}
              />
            ) : undefined
          }
        >
          <View className="w-full max-w-2xl flex-1 self-center gap-5 px-5 py-5">
            {children}
          </View>
        </ScrollView>
        {footer}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
export function Heading({
  title,
  subtitle,
  back = false,
  profile = false,
}: {
  title: string;
  subtitle?: string;
  back?: boolean;
  profile?: boolean;
}) {
  const { user } = useSession();
  function goBack() {
    if (router.canGoBack()) router.back();
    else
      router.replace(
        user?.role === "psychologist"
          ? "/psychologist/home"
          : user
            ? "/patient/home"
            : "/",
      );
  }
  return (
    <View className="gap-3">
      <View className="flex-row items-center justify-between">
        {back ? (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            onPress={goBack}
            className="h-11 w-11 rounded-full border border-[#E8D9EA] bg-white items-center justify-center"
          >
            <ArrowLeft color={purple} size={21} />
          </TouchableOpacity>
        ) : (
          <Text className="text-sm tracking-widest font-bold text-[#773B9F]">
            PSIA
          </Text>
        )}
        {profile && (
          <TouchableOpacity
            onPress={() => router.push("/profile")}
            className="flex-row items-center gap-2 rounded-full bg-white px-4 py-3"
          >
            <UserRound size={17} color={purple} />
            <Text className="font-semibold text-[#773B9F]">Perfil</Text>
          </TouchableOpacity>
        )}
      </View>
      <Text
        accessibilityRole="header"
        className="text-3xl font-bold text-[#241744]"
      >
        {title}
      </Text>
      {subtitle && <Body>{subtitle}</Body>}
    </View>
  );
}
export function Body({ children }: { children: ReactNode }) {
  return <Text className="text-base leading-6 text-[#6F527D]">{children}</Text>;
}
export function Title({ children }: { children: ReactNode }) {
  return <Text className="text-lg font-bold text-[#241744]">{children}</Text>;
}
export function Card({ children }: { children: ReactNode }) {
  return (
    <View className="gap-3 rounded-3xl border border-[#E8D9EA] bg-white p-5">
      {children}
    </View>
  );
}
export function Button({
  label,
  onPress,
  busy,
  secondary,
  disabled,
}: {
  label: string;
  onPress: () => void;
  busy?: boolean;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={busy || disabled}
      onPress={onPress}
      className="min-h-14 rounded-full items-center justify-center px-4 py-3"
      style={{
        backgroundColor: secondary ? "#F6E9FA" : purple,
        opacity: disabled ? 0.55 : 1,
      }}
    >
      {busy ? (
        <ActivityIndicator color={secondary ? purple : "white"} />
      ) : (
        <Text
          className="text-base font-bold text-center"
          style={{ color: secondary ? purple : "white" }}
        >
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View className="gap-2">
      <Text className="font-semibold text-[#4F3563]">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#887491"
        autoCorrect={false}
        className="rounded-2xl bg-white border border-[#E8D9EA] px-4 min-h-14 text-base text-[#241744]"
        {...props}
      />
    </View>
  );
}
export function Feedback({
  loading,
  failed,
  retry,
}: {
  loading: boolean;
  failed: boolean;
  retry: () => void;
}) {
  if (loading) return <ActivityIndicator color={purple} />;
  if (failed)
    return (
      <Card>
        <Body>Não foi possível carregar os dados.</Body>
        <Button secondary label="Tentar novamente" onPress={retry} />
      </Card>
    );
  return null;
}
export function PatientNav({
  history = false,
  disabled = false,
}: {
  history?: boolean;
  disabled?: boolean;
}) {
  const tabs = [
    {
      label: "Relato",
      Icon: PenLine,
      active: !history,
      go: () => router.replace("/patient/home"),
    },
    {
      label: "Histórico",
      Icon: Clock3,
      active: history,
      go: () => router.replace("/patient/history"),
    },
    {
      label: "Perfil",
      Icon: UserRound,
      active: false,
      go: () => router.push("/profile"),
    },
  ];
  return (
    <View className="mx-5 mb-2 flex-row rounded-full bg-white border border-[#E8D9EA] p-1">
      {tabs.map(({ label, Icon, active, go }) => (
        <TouchableOpacity
          key={label}
          disabled={disabled || active}
          accessibilityState={{ selected: active }}
          onPress={go}
          style={{
            backgroundColor: active ? "#F6E9FA" : "white",
            opacity: disabled ? 0.5 : 1,
          }}
          className="flex-1 rounded-full items-center py-2 gap-1"
        >
          <Icon size={19} color={purple} />
          <Text className="text-xs font-semibold text-[#66318C]">{label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
