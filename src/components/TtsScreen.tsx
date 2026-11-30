import { useState, useEffect } from "react";
import { ArrowLeft, Download, Loader2, Play, Volume2 } from "lucide-react";
import { ILLUSTRATIONS } from "../constants";
import type { GeneratedAudioClip, ScreenId } from "../types";
import { SafeImage } from "./SafeImage";

interface TtsScreenProps {
  onNavigate: (screen: ScreenId) => void;
  initialText?: string;
  onConsumeInitialText?: () => void;
}

const VOICES = [
  { id: "Kore", label: "Kore · Cálida y dulce" },
  { id: "Puck", label: "Puck · Alegre y juguetona" },
  { id: "Zephyr", label: "Zephyr · Serena y suave" },
  { id: "Charon", label: "Charon · Narrador expresivo" },
  { id: "Fenrir", label: "Fenrir · Entusiasta" },
];

const ESTILOS = [
  "Voz cálida, alegre y expresiva para niños de Educación Inicial",
  "Tono suave y tranquilo para la hora de la calma o descanso",
  "Narración divertida de cuentacuentos con pausas claras",
  "Consigna amable y entusiasta para motivar una actividad",
];

const TEXTOS_RAPIDOS = [
  {
    label: "Saludo de bienvenida",
    text: "¡Buenos días, mis pequeños exploradores! Hoy el sol salió a saludarnos y tenemos un día maravilloso lleno de juegos, canciones y colores para compartir juntos.",
  },
  {
    label: "Hora de ordenar",
    text: "A guardar, a guardar, cada cosa en su lugar. Sin tirar, sin romper, que mañana hay que volver. Muy bien equipo, qué ordenado está quedando nuestro salón.",
  },
  {
    label: "Cuento de la semillita",
    text: "Había una vez una semillita muy pequeñita que dormía bajo la tierra tibia. Un día cayó una gotita de lluvia, salió el sol con su abrazo dorado, y la semillita estiró una hojita verde para saludar al jardín.",
  },
];

function buildWavBlobFromPcm(pcmBytes: Uint8Array, sampleRate = 24000): Blob {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const buffer = new ArrayBuffer(44 + pcmBytes.length);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i++) {
      view.setUint8(offset + i, value.charCodeAt(i));
    }
  };

  writeAscii(0, "RIFF");
  view.setUint32(4, 36 + pcmBytes.length, true);
  writeAscii(8, "WAVE");
  writeAscii(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeAscii(36, "data");
  view.setUint32(40, pcmBytes.length, true);

  new Uint8Array(buffer, 44).set(pcmBytes);
  return new Blob([buffer], { type: "audio/wav" });
}

function base64ToWavUrl(base64: string, mimeType = "audio/wav"): string {
  const cleanBase64 = base64.replace(/\s+/g, "");
  const binary = atob(cleanBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  const hasRiffHeader =
    bytes.length >= 4 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46;

  const blob = hasRiffHeader
    ? new Blob([bytes], { type: mimeType.includes("wav") ? mimeType : "audio/wav" })
    : buildWavBlobFromPcm(bytes, 24000);

  return URL.createObjectURL(blob);
}

export function TtsScreen({
  onNavigate,
  initialText,
  onConsumeInitialText,
}: TtsScreenProps) {
  const [text, setText] = useState(
    initialText || TEXTOS_RAPIDOS[0].text
  );
  const [voiceName, setVoiceName] = useState("Kore");
  const [style, setStyle] = useState(ESTILOS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentClip, setCurrentClip] = useState<GeneratedAudioClip | null>(null);
  const [history, setHistory] = useState<GeneratedAudioClip[]>([]);

  useEffect(() => {
    if (initialText) {
      setText(initialText);
      onConsumeInitialText?.();
    }
  }, [initialText, onConsumeInitialText]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) {
      setError("Escribe un mensaje, cuento o rima para convertirlo a voz.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/tts/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voiceName, style }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok || !data) {
        throw new Error(
          data?.error || "No pudimos generar el audio en este momento. Intenta nuevamente."
        );
      }

      if (!data.audioBase64) {
        throw new Error("No recibimos el archivo de audio. Intenta con un texto más corto.");
      }

      const audioUrl = base64ToWavUrl(data.audioBase64, data.mimeType || "audio/wav");
      const newClip: GeneratedAudioClip = {
        id: `${Date.now()}`,
        text: text.trim(),
        voiceName,
        style,
        audioUrl,
        createdAt: new Date().toLocaleTimeString("es-ES", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setCurrentClip(newClip);
      setHistory((prev) => [newClip, ...prev].slice(0, 5));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un problema al generar la voz. Intenta de nuevo."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-900 mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al inicio</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Convertir texto a voz
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Crea narraciones expresivas para cuentos, saludos y transiciones en el salón.
          </p>
        </div>

        <div className="hidden sm:block w-32 h-20 rounded-2xl overflow-hidden border border-slate-200 bg-white shrink-0">
          <SafeImage
            src={ILLUSTRATIONS.tts}
            alt="Ilustración de pajarito cantando sobre un libro"
            className="w-full h-full object-cover"
            fallbackTitle="Texto a voz"
            accent="green"
          />
        </div>
      </div>

      {/* Two-zone layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Control Deck */}
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 space-y-6 shadow-sm"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="tts-text"
                className="block text-sm font-semibold text-slate-800"
              >
                Texto para narrar
              </label>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {text.length} / 2500 caracteres
              </span>
            </div>

            <textarea
              id="tts-text"
              rows={6}
              maxLength={2500}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Escribe aquí el cuento, canción o indicación para tus niños..."
              className="w-full px-4 py-3 text-base rounded-2xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 leading-relaxed"
            />

            <div className="flex flex-wrap gap-2 pt-1">
              {TEXTOS_RAPIDOS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setText(item.text)}
                  className="text-xs font-medium px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="voice-select"
                className="block text-sm font-semibold text-slate-800"
              >
                Voz del narrador
              </label>
              <select
                id="voice-select"
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                {VOICES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="style-select"
                className="block text-sm font-semibold text-slate-800"
              >
                Expresión y ritmo
              </label>
              <select
                id="style-select"
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              >
                {ESTILOS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-orange-50 border border-orange-200 text-sm text-orange-900"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-base font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-400 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-emerald-600"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Generando audio...</span>
              </>
            ) : (
              <>
                <Volume2 className="w-5 h-5" />
                <span>Convertir texto a voz</span>
              </>
            )}
          </button>
        </form>

        {/* Right Audio Player & History Stage */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 space-y-5 shadow-sm">
            {!currentClip && !loading && (
              <div className="text-center space-y-4 py-4">
                <div className="w-44 h-32 mx-auto rounded-2xl overflow-hidden border border-slate-100">
                  <SafeImage
                    src={ILLUSTRATIONS.tts}
                    alt="Ilustración de pajarito con notas musicales"
                    className="w-full h-full object-cover"
                    fallbackTitle="Estudio de voz"
                    accent="green"
                  />
                </div>
                <div className="space-y-1.5">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Reproductor listo para tu salón
                  </h2>
                  <p className="text-sm text-slate-600">
                    Presiona &ldquo;Convertir texto a voz&rdquo; para escuchar el audio aquí y descargarlo en formato WAV.
                  </p>
                </div>
              </div>
            )}

            {loading && (
              <div className="text-center py-8 space-y-3">
                <Loader2 className="w-9 h-9 text-emerald-700 animate-spin mx-auto" />
                <p className="text-sm font-medium text-slate-700">
                  Grabando narración con voz {voiceName}...
                </p>
              </div>
            )}

            {currentClip && !loading && (
              <div className="space-y-5">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-emerald-700 tabular-nums">
                    Voz {currentClip.voiceName} · {currentClip.createdAt}
                  </p>
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Audio generado
                  </h2>
                </div>

                <p className="text-sm text-slate-600 line-clamp-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  {currentClip.text}
                </p>

                <audio
                  key={currentClip.id}
                  controls
                  autoPlay
                  src={currentClip.audioUrl}
                  className="w-full"
                />

                <a
                  href={currentClip.audioUrl}
                  download={`aula-magica-${currentClip.voiceName.toLowerCase()}.wav`}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar audio (.wav)</span>
                </a>
              </div>
            )}
          </div>

          {history.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3 shadow-sm">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Audios recientes ({history.length})
              </h3>
              <div className="space-y-2">
                {history.map((clip) => (
                  <button
                    key={clip.id}
                    type="button"
                    onClick={() => setCurrentClip(clip)}
                    className={`w-full flex items-center justify-between gap-3 p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      currentClip?.id === clip.id
                        ? "bg-emerald-50 border-emerald-200"
                        : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-500 tabular-nums">
                        {clip.voiceName} · {clip.createdAt}
                      </p>
                      <p className="text-sm font-medium text-slate-800 truncate">
                        {clip.text}
                      </p>
                    </div>
                    <Play className="w-4 h-4 text-emerald-700 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
