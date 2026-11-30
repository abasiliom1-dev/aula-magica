import { useState, useEffect } from "react";
import {
  ArrowLeft,
  CheckSquare,
  Copy,
  Check,
  Printer,
  Volume2,
  Loader2,
  Square,
  RefreshCw,
} from "lucide-react";
import { ILLUSTRATIONS } from "../constants";
import type { GeneratedActivity, ScreenId } from "../types";
import { SafeImage } from "./SafeImage";

interface ActivitiesScreenProps {
  onNavigate: (screen: ScreenId) => void;
  onSendToTts: (text: string) => void;
}

const EDADES = ["3 años", "4 años", "5 años", "Multiedad (3 a 5 años)"];
const AREAS = [
  "Comunicación y lenguaje",
  "Matemática lúdica",
  "Psicomotricidad",
  "Ciencia y exploración",
  "Arte y creatividad",
  "Convivencia y emociones",
];
const DURACIONES = ["30 minutos", "45 minutos", "60 minutos"];

const TEMAS_SUGERIDOS = [
  "Los insectos del jardín",
  "Luces, sombras y formas",
  "El mercado de frutas",
  "Cuidamos nuestras emociones",
];

const STORAGE_KEY = "aula_magica_recent_activities_v1";

export function ActivitiesScreen({
  onNavigate,
  onSendToTts,
}: ActivitiesScreenProps) {
  const [edad, setEdad] = useState("4 años");
  const [area, setArea] = useState("Comunicación y lenguaje");
  const [duracion, setDuracion] = useState("45 minutos");
  const [tema, setTema] = useState("");
  const [enfoque, setEnfoque] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activity, setActivity] = useState<GeneratedActivity | null>(null);
  const [checkedMaterials, setCheckedMaterials] = useState<Record<number, boolean>>({});
  const [activeMoment, setActiveMoment] = useState<"inicio" | "desarrollo" | "cierre">("inicio");
  const [copied, setCopied] = useState(false);
  const [recentActivities, setRecentActivities] = useState<GeneratedActivity[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setRecentActivities(JSON.parse(raw));
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const saveRecent = (item: GeneratedActivity) => {
    const withMeta: GeneratedActivity = {
      ...item,
      id: `${Date.now()}`,
      edad,
      area,
    };
    const next = [withMeta, ...recentActivities].slice(0, 4);
    setRecentActivities(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tema.trim()) {
      setError("Escribe un tema o elige una sugerencia para crear tu actividad.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/activities/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ edad, area, tema, duracion, enfoque }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "No pudimos generar la actividad.");
      }

      setActivity(data);
      setCheckedMaterials({});
      setActiveMoment("inicio");
      saveRecent(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error inesperado.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!activity) return;
    const text = [
      `ACTIVIDAD: ${activity.titulo}`,
      `Edad: ${edad} | Área: ${area} | Duración: ${duracion}`,
      `\nPropósito: ${activity.proposito}`,
      `Competencia: ${activity.competencia}`,
      `\nMateriales:\n- ${activity.materiales.join("\n- ")}`,
      `\n1. INICIO (${activity.inicio.duracion}):\n${activity.inicio.descripcion}`,
      `Preguntas guía:\n- ${activity.inicio.preguntasGuia.join("\n- ")}`,
      `\n2. DESARROLLO (${activity.desarrollo.duracion}):\n${activity.desarrollo.descripcion}`,
      `Adaptación inclusiva: ${activity.desarrollo.adaptacionInclusiva}`,
      `\n3. CIERRE (${activity.cierre.duracion}):\n${activity.cierre.descripcion}`,
      `Evidencia de aprendizaje: ${activity.cierre.evidenciaAprendizaje}`,
      `\nConsejo docente: ${activity.consejoDocente}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("No se pudo copiar al portapapeles.");
    }
  };

  const handleListen = () => {
    if (!activity) return;
    const script = `Hola niños y niñas. Hoy jugaremos con la actividad: ${activity.titulo}. ${activity.inicio.descripcion} Para cerrar nuestra aventura: ${activity.cierre.descripcion}`;
    onSendToTts(script);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Screen Header */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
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
            Crear actividades
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Planifica sesiones lúdicas para Educación Inicial con inicio, desarrollo y cierre.
          </p>
        </div>

        <div className="hidden sm:block w-32 h-20 rounded-2xl overflow-hidden border border-slate-200 bg-white shrink-0">
          <SafeImage
            src={ILLUSTRATIONS.activities}
            alt="Ilustración de bloques y acuarelas"
            className="w-full h-full object-cover"
            fallbackTitle="Actividades"
            accent="blue"
          />
        </div>
      </div>

      {/* Two-zone sandbox layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Control Deck */}
        <form
          onSubmit={handleGenerate}
          className="no-print lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 space-y-5 shadow-sm"
        >
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Configura tu sesión
            </h2>
            <p className="text-sm text-slate-500">
              Personaliza la propuesta según la edad y los intereses de tu grupo.
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800">
              Edad del grupo
            </label>
            <div className="grid grid-cols-2 gap-2">
              {EDADES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setEdad(item)}
                  className={`px-3 py-2.5 text-sm font-medium rounded-xl border transition-colors cursor-pointer text-center ${
                    edad === item
                      ? "bg-blue-700 text-white border-blue-700"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="area-select"
                className="block text-sm font-semibold text-slate-800"
              >
                Área pedagógica
              </label>
              <select
                id="area-select"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {AREAS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="duracion-select"
                className="block text-sm font-semibold text-slate-800"
              >
                Duración
              </label>
              <select
                id="duracion-select"
                value={duracion}
                onChange={(e) => setDuracion(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {DURACIONES.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="tema-input"
              className="block text-sm font-semibold text-slate-800"
            >
              Tema o proyecto de interés
            </label>
            <input
              id="tema-input"
              type="text"
              value={tema}
              onChange={(e) => setTema(e.target.value)}
              placeholder="Ej. Los insectos del jardín"
              className="w-full px-4 py-3 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <div className="flex flex-wrap gap-2 pt-1">
              {TEMAS_SUGERIDOS.map((sugerencia) => (
                <button
                  key={sugerencia}
                  type="button"
                  onClick={() => setTema(sugerencia)}
                  className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-800 transition-colors cursor-pointer"
                >
                  {sugerencia}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="enfoque-input"
              className="block text-sm font-semibold text-slate-800"
            >
              Detalles del aula (opcional)
            </label>
            <textarea
              id="enfoque-input"
              rows={2}
              value={enfoque}
              onChange={(e) => setEnfoque(e.target.value)}
              placeholder="Ej. Queremos usar material reciclado y trabajar en patio"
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
                <span>Diseñando actividad...</span>
              </>
            ) : (
              <span>Generar actividad pedagógica</span>
            )}
          </button>

          {recentActivities.length > 0 && (
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <p className="text-xs font-semibold text-slate-500">
                Actividades recientes en esta sesión
              </p>
              <div className="space-y-1.5">
                {recentActivities.map((item, idx) => (
                  <button
                    key={item.id || idx}
                    type="button"
                    onClick={() => {
                      setActivity(item);
                      setCheckedMaterials({});
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl bg-slate-50 hover:bg-blue-50 text-sm text-slate-800 font-medium truncate transition-colors cursor-pointer"
                  >
                    {item.titulo}
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>

        {/* Right Interactive Stage */}
        <div className="lg:col-span-7">
          {!activity && !loading && (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center space-y-5">
              <div className="w-48 h-36 mx-auto rounded-2xl overflow-hidden border border-slate-100">
                <SafeImage
                  src={ILLUSTRATIONS.activities}
                  alt="Ilustración de materiales escolares infantiles"
                  className="w-full h-full object-cover"
                  fallbackTitle="Planificador lúdico"
                  accent="blue"
                />
              </div>
              <div className="max-w-md mx-auto space-y-2">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Tu planificación aparecerá aquí
                </h2>
                <p className="text-sm sm:text-base text-slate-600">
                  Completa el tema a la izquierda y genera una experiencia completa con lista interactiva de materiales y preguntas guía.
                </p>
              </div>
            </div>
          )}

          {loading && (
            <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-4">
              <Loader2 className="w-10 h-10 text-blue-700 animate-spin mx-auto" />
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Preparando tu sesión de juego
                </h2>
                <p className="text-sm text-slate-600">
                  Organizando momentos, preguntas abiertas y materiales seguros para {edad}...
                </p>
              </div>
            </div>
          )}

          {activity && !loading && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-7 shadow-sm">
              {/* Header & Actions */}
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-6 border-b border-slate-200">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-blue-700">
                    {edad} · {area} · {duracion}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                    {activity.titulo}
                  </h2>
                </div>

                <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleListen}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>Escuchar</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? "Copiado" : "Copiar"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Imprimir</span>
                  </button>
                </div>
              </div>

              {/* Propósito & Competencia */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <h3 className="font-display text-sm font-bold text-blue-700">
                    Propósito de aprendizaje
                  </h3>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                    {activity.proposito}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-sm font-bold text-orange-600">
                    Competencia sugerida (orientativa)
                  </h3>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                    {activity.competencia}
                  </p>
                  <p className="text-xs text-slate-500">
                    Sugerencia pedagógica orientativa; adáptala según el currículo oficial vigente de tu institución.
                  </p>
                </div>
              </div>

              {/* Checklist interactiva de materiales */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Lista de materiales ({Object.values(checkedMaterials).filter(Boolean).length}/{activity.materiales.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setCheckedMaterials({})}
                    className="no-print inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Reiniciar lista</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activity.materiales.map((mat, index) => {
                    const checked = Boolean(checkedMaterials[index]);
                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() =>
                          setCheckedMaterials((prev) => ({
                            ...prev,
                            [index]: !prev[index],
                          }))
                        }
                        className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          checked
                            ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                            : "bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100"
                        }`}
                      >
                        {checked ? (
                          <CheckSquare className="w-5 h-5 text-emerald-700 shrink-0" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-400 shrink-0" />
                        )}
                        <span className={`text-sm ${checked ? "line-through opacity-80" : ""}`}>
                          {mat}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Momentos de la sesión (Tabs interactivos) */}
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <div className="no-print flex items-center gap-1 p-1 bg-slate-100 rounded-xl w-full sm:w-fit">
                  {(
                    [
                      { id: "inicio", label: `1. Inicio (${activity.inicio.duracion})` },
                      { id: "desarrollo", label: `2. Desarrollo (${activity.desarrollo.duracion})` },
                      { id: "cierre", label: `3. Cierre (${activity.cierre.duracion})` },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveMoment(tab.id)}
                      className={`flex-1 sm:flex-initial px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                        activeMoment === tab.id
                          ? "bg-white text-blue-700 shadow-sm"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {activeMoment === "inicio" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <h4 className="font-display text-lg font-bold text-slate-900">
                        Momento de inicio y motivación
                      </h4>
                      <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                        {activity.inicio.descripcion}
                      </p>
                    </div>
                    <div className="space-y-2 pt-2">
                      <h5 className="text-sm font-semibold text-orange-700">
                        Preguntas para despertar curiosidad
                      </h5>
                      <ul className="space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                        {activity.inicio.preguntasGuia.map((q, i) => (
                          <li key={i}>{q}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {activeMoment === "desarrollo" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <h4 className="font-display text-lg font-bold text-slate-900">
                        Momento de desarrollo y juego central
                      </h4>
                      <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                        {activity.desarrollo.descripcion}
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100 space-y-1">
                      <h5 className="text-sm font-semibold text-blue-900">
                        Adaptación inclusiva
                      </h5>
                      <p className="text-sm text-blue-800 leading-relaxed">
                        {activity.desarrollo.adaptacionInclusiva}
                      </p>
                    </div>
                  </div>
                )}

                {activeMoment === "cierre" && (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <h4 className="font-display text-lg font-bold text-slate-900">
                        Momento de cierre y reflexión
                      </h4>
                      <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                        {activity.cierre.descripcion}
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 space-y-1">
                      <h5 className="text-sm font-semibold text-emerald-900">
                        Evidencia de aprendizaje observable
                      </h5>
                      <p className="text-sm text-emerald-800 leading-relaxed">
                        {activity.cierre.evidenciaAprendizaje}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Consejo docente */}
              <div className="pt-4 border-t border-slate-100">
                <h3 className="font-display text-sm font-bold text-emerald-700 mb-1">
                  Consejo para acompañar al grupo
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {activity.consejoDocente}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
