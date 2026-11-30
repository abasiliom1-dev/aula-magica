import { useState, useRef } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  ImagePlus,
  Loader2,
  Sparkles,
  Upload,
} from "lucide-react";
import { ILLUSTRATIONS } from "../constants";
import type { ImageAnalysisResult, ScreenId } from "../types";
import { SafeImage } from "./SafeImage";

interface ImageAnalysisScreenProps {
  onNavigate: (screen: ScreenId) => void;
}

const FOCUS_AREAS = [
  { id: "dibujo_infantil", label: "Dibujo infantil" },
  { id: "espacio_aula", label: "Rincón o espacio del aula" },
  { id: "material_concreto", label: "Material concreto" },
  { id: "libre", label: "Observación general" },
];

export function ImageAnalysisScreen({ onNavigate }: ImageAnalysisScreenProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>("image/jpeg");
  const [focusArea, setFocusArea] = useState<string>("dibujo_infantil");
  const [contexto, setContexto] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImageAnalysisResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Por favor selecciona un archivo de imagen (JPG, PNG o WebP).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("La imagen supera los 10 MB. Intenta con una foto más ligera.");
      return;
    }

    setError(null);
    setResult(null);
    setMimeType(file.type);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLoadSampleDrawing = async () => {
    setError(null);
    setResult(null);
    try {
      const response = await fetch(ILLUSTRATIONS.images);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          setPreviewUrl(reader.result);
          setMimeType(blob.type || "image/jpeg");
          setFocusArea("dibujo_infantil");
          setContexto("Dibujo realizado con crayones por un niño de 4 años sobre su casa y jardín.");
        }
      };
      reader.readAsDataURL(blob);
    } catch {
      setError("No se pudo cargar el dibujo de ejemplo.");
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewUrl) {
      setError("Sube una fotografía o carga el dibujo de ejemplo antes de analizar.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/images/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: previewUrl,
          mimeType,
          focusArea,
          contexto,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "No pudimos analizar la imagen.");
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error inesperado.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyObservation = async () => {
    if (!result) return;
    const text = [
      result.tituloObservacion,
      `\nDescripción visual:\n${result.descripcionVisual}`,
      `\nFortalezas observadas:\n- ${result.fortalezasObservadas.join("\n- ")}`,
      `\nHabilidades trabajadas:\n- ${result.habilidadesTrabajadas.join("\n- ")}`,
      `\nPreguntas para dialogar con los niños:\n- ${result.preguntasParaDialogar.join("\n- ")}`,
      `\nSugerencias pedagógicas:\n- ${result.sugerenciasPedagogicas.join("\n- ")}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("No se pudo copiar la observación.");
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
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:text-blue-900 mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al inicio</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Analizar imágenes
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Obtén observaciones pedagógicas respetuosas sobre dibujos infantiles, rincones del aula o materiales.
          </p>
        </div>

        <div className="hidden sm:block w-32 h-20 rounded-2xl overflow-hidden border border-slate-200 bg-white shrink-0">
          <SafeImage
            src={ILLUSTRATIONS.images}
            alt="Ilustración de dibujo infantil y lupa de madera"
            className="w-full h-full object-cover"
            fallbackTitle="Análisis visual"
            accent="blue"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Upload & Options */}
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 space-y-5 shadow-sm"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-semibold text-slate-800">
                Fotografía o dibujo
              </label>
              <button
                type="button"
                onClick={handleLoadSampleDrawing}
                className="text-xs font-semibold text-orange-700 hover:text-orange-900 cursor-pointer"
              >
                Usar dibujo de ejemplo
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
              className="hidden"
            />

            {!previewUrl ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl p-8 text-center space-y-3 transition-colors cursor-pointer bg-slate-50 hover:bg-blue-50/40"
              >
                <Upload className="w-8 h-8 text-blue-700 mx-auto" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-800">
                    Toca para subir una imagen
                  </p>
                  <p className="text-xs text-slate-500">
                    JPG, PNG o WebP desde tu computadora o celular
                  </p>
                </div>
              </button>
            ) : (
              <div className="space-y-3">
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 aspect-[4/3]">
                  <img
                    src={previewUrl}
                    alt="Vista previa de la imagen seleccionada para análisis pedagógico"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>Cambiar imagen</span>
                </button>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800">
              Enfoque del análisis
            </label>
            <div className="grid grid-cols-2 gap-2">
              {FOCUS_AREAS.map((area) => (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => setFocusArea(area.id)}
                  className={`px-3 py-2.5 text-xs sm:text-sm font-medium rounded-xl border transition-colors cursor-pointer ${
                    focusArea === area.id
                      ? "bg-blue-700 text-white border-blue-700"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50"
                  }`}
                >
                  {area.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="img-contexto"
              className="block text-sm font-semibold text-slate-800"
            >
              Contexto del aula (opcional)
            </label>
            <textarea
              id="img-contexto"
              rows={2}
              value={contexto}
              onChange={(e) => setContexto(e.target.value)}
              placeholder="Ej. Niña de 4 años dibujando después del paseo al parque"
              className="w-full px-4 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 resize-none"
            />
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
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-base font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Analizando imagen...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Analizar pedagógicamente</span>
              </>
            )}
          </button>

          <p className="text-xs text-slate-500 leading-relaxed">
            Observación pedagógica orientativa sin diagnóstico clínico. Para proteger la privacidad infantil, evita subir rostros o datos personales identificables.
          </p>
        </form>

        {/* Right Analysis Output */}
        <div className="lg:col-span-7">
          {!result && !loading && (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center space-y-5">
              <div className="w-48 h-36 mx-auto rounded-2xl overflow-hidden border border-slate-100">
                <SafeImage
                  src={ILLUSTRATIONS.images}
                  alt="Ilustración de dibujo infantil con lupa"
                  className="w-full h-full object-cover"
                  fallbackTitle="Observación pedagógica"
                  accent="blue"
                />
              </div>
              <div className="max-w-md mx-auto space-y-2">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Mirada pedagógica respetuosa
                </h2>
                <p className="text-sm sm:text-base text-slate-600">
                  Sube un dibujo infantil o una foto de un rincón del aula para descubrir fortalezas, habilidades trabajadas y preguntas abiertas para conversar.
                </p>
              </div>
            </div>
          )}

          {loading && (
            <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-4">
              <Loader2 className="w-10 h-10 text-blue-700 animate-spin mx-auto" />
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Observando detalles de la imagen
                </h2>
                <p className="text-sm text-slate-600">
                  Preparando descripción pedagógica y preguntas abiertas...
                </p>
              </div>
            </div>
          )}

          {result && !loading && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 border-b border-slate-200">
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-blue-700">
                    Observación pedagógica · Educación Inicial
                  </p>
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    {result.tituloObservacion}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={handleCopyObservation}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-700" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>{copied ? "Copiado" : "Copiar informe"}</span>
                </button>
              </div>

              <div className="space-y-2">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Descripción visual
                </h3>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {result.descripcionVisual}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 space-y-2">
                  <h3 className="font-display text-sm font-bold text-emerald-900">
                    Fortalezas observadas
                  </h3>
                  <ul className="space-y-1.5 text-sm text-emerald-900/90 list-disc pl-4">
                    {result.fortalezasObservadas.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100 space-y-2">
                  <h3 className="font-display text-sm font-bold text-blue-900">
                    Habilidades trabajadas
                  </h3>
                  <ul className="space-y-1.5 text-sm text-blue-900/90 list-disc pl-4">
                    {result.habilidadesTrabajadas.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-orange-50 border border-orange-100 space-y-2">
                <h3 className="font-display text-sm font-bold text-orange-900">
                  Preguntas abiertas para dialogar con los niños
                </h3>
                <ul className="space-y-1.5 text-sm text-orange-950 list-disc pl-4">
                  {result.preguntasParaDialogar.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Sugerencias para continuar en clase
                </h3>
                <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                  {result.sugerenciasPedagogicas.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
