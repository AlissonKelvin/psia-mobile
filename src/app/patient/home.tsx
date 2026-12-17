import {
  AudioModule,
  RecordingPresets,
  useAudioRecorder,
  setAudioModeAsync,
} from "expo-audio";
import { useQueryClient } from "@tanstack/react-query";
import { Mic, Square } from "lucide-react-native";
import { useState, useEffect, useRef } from "react";
import {
  Text,
  TextInput,
  View,
  TouchableOpacity,
  Platform,
} from "react-native";
import {
  Page,
  Heading,
  Body,
  Button,
  PatientNav,
  Card,
  purple,
} from "@/components/ui";
import {
  createAudioJournal,
  createTextJournal,
} from "@/services/journal-service";

const MAX_SECONDS = 30;
const MAX_TEXT_LENGTH = 140;
export default function PatientHome() {
  const cache = useQueryClient();
  const [audio, setAudio] = useState(Platform.OS !== "web");
  const [text, setText] = useState("");
  const [uri, setUri] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const stopping = useRef(false);
  const locked = busy || recording;
  async function start() {
    setBusy(true);
    setNotice("");
    try {
      const permission = await AudioModule.requestRecordingPermissionsAsync();
      if (!permission.granted)
        return setNotice("Permita o uso do microfone para gravar seu relato.");
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
      await recorder.prepareToRecordAsync();
      recorder.record();
      setSeconds(0);
      setRecording(true);
    } catch {
      setNotice("Não foi possível iniciar o microfone.");
      void setAudioModeAsync({ allowsRecording: false }).catch(() => {});
    } finally {
      setBusy(false);
    }
  }
  async function stop() {
    if (stopping.current) return;
    stopping.current = true;
    setBusy(true);
    try {
      await recorder.stop();
      if (!recorder.uri) throw new Error();
      setUri(recorder.uri);
    } catch {
      setNotice("Não foi possível salvar a gravação. Tente novamente.");
    } finally {
      setRecording(false);
      await setAudioModeAsync({ allowsRecording: false }).catch(() => {});
      stopping.current = false;
      setBusy(false);
    }
  }
  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(
      () => setSeconds((n) => Math.min(n + 1, MAX_SECONDS)),
      1000,
    );
    const limit = setTimeout(stop, MAX_SECONDS * 1000);
    return () => {
      clearInterval(timer);
      clearTimeout(limit);
    };
  }, [recording, recorder]);
  async function send() {
    if (locked || (audio ? !uri : !text.trim())) return;
    setBusy(true);
    setNotice("");
    try {
      if (audio && uri) {
        await createAudioJournal(uri);
        setUri(null);
        setSeconds(0);
      } else {
        await createTextJournal(text.trim());
        setText("");
      }
      setNotice("Relato enviado. Você pode consultá-lo no histórico.");
    } catch {
      setNotice(
        "Não foi possível confirmar o envio. Confira o histórico antes de tentar novamente.",
      );
    } finally {
      void cache.invalidateQueries({ queryKey: ["journal-entries"] });
      setBusy(false);
    }
  }
  return (
    <Page footer={<PatientNav disabled={locked} />}>
      <Heading
        title="Como você está hoje?"
        subtitle="Registre algo que gostaria de compartilhar com sua psicóloga."
      />
      <View className="flex-row gap-2">
        {["Áudio", "Texto"].map((label, i) => (
          <View key={label} className="flex-1">
            <Button
              label={label}
              disabled={locked}
              onPress={() => {
                setAudio(i === 0);
                setNotice("");
              }}
              secondary={audio !== (i === 0)}
            />
          </View>
        ))}
      </View>
      {audio ? (
        <Card>
          <View className="items-center gap-4 py-3">
            <TouchableOpacity
              disabled={busy || !!uri}
              accessibilityRole="button"
              accessibilityLabel={recording ? "Parar gravação" : "Gravar áudio"}
              onPress={recording ? stop : start}
              className="h-28 w-28 items-center justify-center rounded-full"
              style={{
                backgroundColor: recording ? "#AD3252" : purple,
                opacity: uri ? 0.5 : 1,
              }}
            >
              {recording ? (
                <Square color="white" fill="white" size={32} />
              ) : (
                <Mic color="white" size={46} />
              )}
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-[#241744]">
              00:{String(seconds).padStart(2, "0")} / 00:30
            </Text>
            <Body>
              {uri
                ? "Gravação concluída"
                : recording
                  ? "Toque para parar"
                  : "Toque para começar a gravar"}
            </Body>
          </View>
          {!!uri && (
            <Button
              secondary
              disabled={busy}
              label="Descartar gravação"
              onPress={() => {
                setUri(null);
                setSeconds(0);
              }}
            />
          )}
        </Card>
      ) : (
        <Card>
          <TextInput
            accessibilityLabel="Meu relato"
            editable={!busy}
            placeholder="Escreva sobre o seu dia..."
            placeholderTextColor="#887491"
            value={text}
            onChangeText={setText}
            multiline
            maxLength={MAX_TEXT_LENGTH}
            textAlignVertical="top"
            className="min-h-40 text-base text-[#241744]"
          />
          <Text className="text-right text-[#6F527D]">
            {text.length}/{MAX_TEXT_LENGTH}
          </Text>
        </Card>
      )}
      {!!notice && (
        <Text
          accessibilityLiveRegion="polite"
          className="text-base font-semibold text-[#4F3563]"
        >
          {notice}
        </Text>
      )}
      {(!audio || !!uri) && (
        <Button
          label="Enviar relato"
          onPress={send}
          busy={busy}
          disabled={!audio && !text.trim()}
        />
      )}
      <Text className="text-sm leading-5 text-[#6F527D]">
        Os relatos são enviados à Groq para análise por IA. No caso de áudio, a
        gravação também é enviada para transcrição.
      </Text>
    </Page>
  );
}
