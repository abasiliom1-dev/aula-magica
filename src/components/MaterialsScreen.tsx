import { useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Layers,
  Loader2,
  Maximize2,
  Minimize2,
  Printer,
  Volume2,
} from "lucide-react";
import { ILLUSTRATIONS } from "../constants";
import type { GeneratedMaterial, ScreenId } from "../types";
import { SafeImage } from "./SafeImage";

interface MaterialsScreenProps {
  onNavigate: (screen: ScreenId) => void;
  onSendToTts: (text: string) => void;
}

const TIPOS_MATERIAL = [
  "Tarjetas ilustradas",
  "Cuento breve por escenas",
  "Rima o canción infantil",
  "Ficha de exploración",
];

const EDADES = ["3 años", "4 años", "5 años"];

const TEMAS_EJEMPLO = [
  "Las emociones del osito",
  "Frutas y colores del mercado",
  "Cuidamos las plantitas",
  "Los medios de transporte",
];

const COLOR_HEADER_CLASSES: Record<string, string> = {
  azul: "bg-blue-700 text-white",
  naranja: "bg-orange-600 text-white",
  verde: "bg-emerald-700 text-white",
};

export function MaterialsScreen({
  onNavigate,
  onSendToTts,
}: MaterialsScreenProps) {
  const [tipo, setTipo] = useState("Tarjetas ilustradas");
  const [edad, setEdad] = useState("4 años");
  const [cantidad, setCantidad] = useState(4);
  const [tema, setTema] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [material, setMaterial] = useState<GeneratedMaterial | null>(null);
  const [presentationMode, setPresentationMode] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tema.trim()) {
      setError("Indica un tema para elaborar el material didáctico.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/materials/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo, edad, tema, cantidad }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "No se pudo crear el material.");
      }

      setMaterial(data);
      setCurrentSlide(0);
      setPresentationMode(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado al generar.");
    } finally {
      setLoading(false);
    }
  };

  const handleNarrateAll = () => {
    if (!material) return;
    const textoCompleto = [
      material.titulo,
      ...material.elementos.map((el) => `${el.titulo}. ${el.contenido}`),
    ].join(". ");
    onSendToTts(textoCompleto);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onNavigate("home")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-700 hover:text-orange-900 mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al inicio</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Materiales didácticos
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Crea tarjetas, cuentos por escenas, rimas y fichas listas para proyectar o imprimir.
          </p>
        </div>

        <div className="hidden sm:block w-32 h-20 rounded-2xl overflow-hidden border border-slate-200 bg-white shrink-0">
          <SafeImage
            src={ILLUSTRATIONS.materials}
            alt="Ilustración de libro abierto y tarjetas educativas"
            className="w-full h-full object-cover"
            fallbackTitle="Materiales"
            accent="orange"
          />
        </div>
      </div>

      {/* Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls */}
        <form
          onSubmit={handleGenerate}
          className="no-print lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-6 space-y-5 shadow-sm"
        >
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Diseña tu recurso
            </h2>
            <p className="text-sm text-slate-500">
              Elige el formato y la cantidad de tarjetas o escenas.
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800">
              Tipo de material
            </label>
            <div className="grid grid-cols-1 gap-2">
              {TIPOS_MATERIAL.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTipo(item)}
                  className={`px-3.5 py-2.5 text-sm font-medium rounded-xl border text-left transition-colors cursor-pointer ${
                    tipo === item
                      ? "bg-orange-600 text-white border-orange-600"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-orange-50"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label
                htmlFor="mat-edad"
                className="block text-sm font-semibold text-slate-800"
              >
                Edad
              </label>
              <select
                id="mat-edad"
                value={edad}
                onChange={(e) => setEdad(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500"
              >
                {EDADES.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="mat-cantidad"
                className="block text-sm font-semibold text-slate-800 tabular-nums"
              >
                Piezas: {cantidad}
              </label>
              <input
                id="mat-cantidad"
                type="range"
                min={3}
                max={6}
                value={cantidad}
                onChange={(e) => setCantidad(Number(e.target.value))}
                className="w-full accent-orange-600 cursor-pointer mt-2"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="mat-tema"
              className="block text-sm font-semibold text-slate-800"
            >
              Tema del material
            </label>
            <input
              id="mat-tema"
              type="text"
              value={tema}
              onChange={(e) => setTema(e.target.value)}
              placeholder="Ej. Las emociones del osito"
              className="w-full px-4 py-3 text-sm rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
            <div className="flex flex-wrap gap-2 pt-1">
              {TEMAS_EJEMPLO.map((ej) => (
                <button
                  key={ej}
                  type="button"
                  onClick={() => setTema(ej)}
                  className="text-xs font-medium px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-orange-50 text-slate-700 hover:text-orange-800 transition-colors cursor-pointer"
                >
                  {ej}
                </button>
              ))}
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
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-base font-semibold text-white bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 rounded-xl transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-orange-500"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Elaborando material...</span>
              </>
            ) : (
              <span>Crear material didáctico</span>
            )}
          </button>
        </form>

        {/* Interactive Stage */}
        <div className="lg:col-span-8">
          {!material && !loading && (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center space-y-5">
              <div className="w-48 h-36 mx-auto rounded-2xl overflow-hidden border border-slate-100">
                <SafeImage
                  src={ILLUSTRATIONS.materials}
                  alt="Ilustración de tarjetas y cuentos infantiles"
                  className="w-full h-full object-cover"
                  fallbackTitle="Tarjetas y cuentos"
                  accent="orange"
                />
              </div>
              <div className="max-w-md mx-auto space-y-2">
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Tus tarjetas o escenas aparecerán aquí
                </h2>
                <p className="text-sm sm:text-base text-slate-600">
                  Podrás proyectarlas tarjeta por tarjeta en modo presentación, narrarlas con voz o imprimirlas para recortar.
                </p>
              </div>
            </div>
          )}

          {loading && (
            <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-4">
              <Loader2 className="w-10 h-10 text-orange-600 animate-spin mx-auto" />
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Creando {tipo.toLowerCase()}
                </h2>
                <p className="text-sm text-slate-600">
                  Preparando textos breves, pistas visuales y preguntas para {edad}...
                </p>
              </div>
            </div>
          )}

          {material && !loading && (
            <div className="space-y-6">
              {/* Material Header Card */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-orange-700">
                      {tipo} · {edad} · {material.elementos.length} piezas
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                      {material.titulo}
                    </h2>
                    <p className="text-sm sm:text-base text-slate-600">
                      {material.subtitulo}
                    </p>
                  </div>

                  <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPresentationMode((p) => !p)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {presentationMode ? (
                        <>
                          <Minimize2 className="w-4 h-4" />
                          <span>Ver cuadrícula</span>
                        </>
                      ) : (
                        <>
                          <Maximize2 className="w-4 h-4" />
                          <span>Modo presentación</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleNarrateAll}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>Narrar todo</span>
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

                <div className="pt-3 border-t border-slate-100 text-sm text-slate-700">
                  <span className="font-semibold text-slate-900">Orientación docente: </span>
                  {material.instruccionesDocente}
                </div>
              </div>

              {/* Presentation Mode vs Grid Mode */}
              {presentationMode ? (
                <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                  {(() => {
                    const el = material.elementos[currentSlide];
                    const headerClass =
                      COLOR_HEADER_CLASSES[el.colorSugerido] || COLOR_HEADER_CLASSES.azul;
                    return (
                      <div>
                        <div className={`px-6 sm:px-8 py-5 flex items-center justify-between ${headerClass}`}>
                          <span className="font-display text-sm font-semibold tabular-nums">
                            Tarjeta {currentSlide + 1} de {material.elementos.length}
                          </span>
                          <button
                            type="button"
                            onClick={() => onSendToTts(`${el.titulo}. ${el.contenido}`)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-semibold cursor-pointer"
                          >
                            <Volume2 className="w-4 h-4" />
                            <span>Leer en voz alta</span>
                          </button>
                        </div>

                        <div className="p-8 sm:p-12 space-y-6 text-center max-w-2xl mx-auto">
                          <h3 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
                            {el.titulo}
                          </h3>
                          <p className="text-lg sm:text-xl text-slate-700 leading-relaxed">
                            {el.contenido}
                          </p>
                          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-700">
                            <span className="font-semibold text-slate-900">Para dibujar o mostrar: </span>
                            {el.pistaVisual}
                          </div>
                          <p className="text-base font-medium text-blue-800">
                            Pregunta sugerida: &ldquo;{el.preguntaNinos}&rdquo;
                          </p>
                        </div>

                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                          <button
                            type="button"
                            disabled={currentSlide === 0}
                            onClick={() => setCurrentSlide((s) => Math.max(0, s - 1))}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                            <span>Anterior</span>
                          </button>

                          <button
                            type="button"
                            disabled={currentSlide === material.elementos.length - 1}
                            onClick={() =>
                              setCurrentSlide((s) =>
                                Math.min(material.elementos.length - 1, s + 1)
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-40 cursor-pointer"
                          >
                            <span>Siguiente</span>
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {material.elementos.map((el, index) => {
                    const headerClass =
                      COLOR_HEADER_CLASSES[el.colorSugerido] || COLOR_HEADER_CLASSES.azul;
                    return (
                      <article
                        key={index}
                        className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col"
                      >
                        <div className={`px-5 py-3.5 flex items-center justify-between ${headerClass}`}>
                          <span className="font-display text-sm font-bold tabular-nums flex items-center gap-2">
                            <Layers className="w-4 h-4" />
                            <span>Pieza {index + 1}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => onSendToTts(`${el.titulo}. ${el.contenido}`)}
                            className="no-print inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-semibold cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>Escuchar</span>
                          </button>
                        </div>

                        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2">
                            <h3 className="font-display text-xl font-bold text-slate-900">
                              {el.titulo}
                            </h3>
                            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                              {el.contenido}
                            </p>
                          </div>

                          <div className="space-y-2 pt-3 border-t border-slate-100 text-xs sm:text-sm">
                            <p className="text-slate-600">
                              <span className="font-semibold text-slate-900">Apoyo visual: </span>
                              {el.pistaVisual}
                            </p>
                            <p className="text-blue-800 font-medium">
                              &ldquo;{el.preguntaNinos}&rdquo;
                            </p>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {/* Actividad complementaria */}
              <div className="bg-emerald-50 rounded-3xl border border-emerald-200 p-6">
                <h3 className="font-display text-base font-bold text-emerald-900 mb-1">
                  Idea extra para extender el juego
                </h3>
                <p className="text-sm sm:text-base text-emerald-900/90 leading-relaxed">
                  {material.actividadComplementaria}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
