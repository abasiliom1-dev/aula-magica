import { ArrowRight } from "lucide-react";
import { ILLUSTRATIONS, MODULE_CARDS, PEDAGOGICAL_PILLARS } from "../constants";
import type { ScreenId } from "../types";
import { SafeImage } from "./SafeImage";

interface HomeScreenProps {
  onNavigate: (screen: ScreenId) => void;
}

const ACCENT_BUTTON_CLASSES = {
  blue: "bg-blue-700 hover:bg-blue-800 text-white focus-visible:ring-blue-600",
  orange: "bg-orange-600 hover:bg-orange-700 text-white focus-visible:ring-orange-500",
  green: "bg-emerald-700 hover:bg-emerald-800 text-white focus-visible:ring-emerald-600",
};

const ACCENT_KICKER_CLASSES = {
  blue: "text-blue-700",
  orange: "text-orange-700",
  green: "text-emerald-700",
};

export function HomeScreen({ onNavigate }: HomeScreenProps) {
  return (
    <div className="space-y-16 pb-16">
      {/* Hero & Bienvenida Docente */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-sm font-semibold text-emerald-700 tracking-tight">
                Educación Inicial · Espacio creativo para docentes
              </p>

              <div className="space-y-4">
                <h1
                  className="font-display font-extrabold tracking-tight text-blue-800 leading-[1.06]"
                  style={{ fontSize: "clamp(2.5rem, 4.5vw, 3.85rem)", textWrap: "balance" }}
                >
                  AULA MÁGICA
                </h1>

                <p className="text-lg sm:text-xl font-medium text-slate-800 leading-relaxed max-w-xl">
                  ¡Bienvenida y bienvenido, profe! Este es tu rincón digital para imaginar, organizar y enriquecer cada jornada con tus niñas y niños.
                </p>

                <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                  Diseña actividades lúdicas, prepara materiales didácticos en minutos, convierte cuentos en voz expresiva y obtén miradas pedagógicas sobre dibujos y espacios del aula.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate("activities")}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-sm transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-orange-500"
                >
                  <span>Crear actividad ahora</span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                <a
                  href="#menu-herramientas"
                  className="inline-flex items-center justify-center px-5 py-3.5 text-base font-semibold text-blue-700 hover:text-blue-900 hover:bg-blue-50 rounded-xl transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  Ver las cuatro opciones
                </a>
              </div>

              {/* Tricolor classroom visual bar (azul, naranja, verde) */}
              <div className="grid grid-cols-3 gap-2 max-w-xs pt-2" aria-hidden="true">
                <div className="h-1.5 rounded-full bg-blue-600" />
                <div className="h-1.5 rounded-full bg-orange-500" />
                <div className="h-1.5 rounded-full bg-emerald-600" />
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[260px] sm:min-h-[340px] rounded-3xl overflow-hidden border border-slate-200 bg-slate-50 shadow-sm">
                <SafeImage
                  src={ILLUSTRATIONS.hero}
                  alt="Dibujo infantil de una mesa de Educación Inicial con bloques de madera, libros ilustrados, pinceles, brotes verdes y pajaritos de papel"
                  className="w-full h-full object-cover"
                  fallbackTitle="Aula de Educación Inicial"
                  accent="blue"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Menú con cuatro opciones */}
      <section
        id="menu-herramientas"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8"
      >
        <div className="max-w-2xl space-y-2">
          <h2
            className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
            style={{ textWrap: "balance" }}
          >
            Cuatro herramientas pensadas para tu aula
          </h2>
          <p className="text-base text-slate-600">
            Selecciona una opción para abrir su pantalla de trabajo y comenzar a crear.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {MODULE_CARDS.map((card) => (
            <article
              key={card.id}
              className="group bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col"
            >
              <button
                type="button"
                onClick={() => onNavigate(card.id)}
                className="block w-full aspect-[16/10] bg-white border-b border-slate-100 overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
              >
                <SafeImage
                  src={card.image}
                  alt={card.imageAlt}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  fallbackTitle={card.title}
                  accent={card.accent}
                />
              </button>

              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-2">
                  <p className={`text-xs font-semibold ${ACCENT_KICKER_CLASSES[card.accent]}`}>
                    {card.kicker}
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                    {card.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onNavigate(card.id)}
                    className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${ACCENT_BUTTON_CLASSES[card.accent]}`}
                  >
                    <span>{card.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Guía breve para el trabajo diario */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <p className="font-display text-sm font-bold text-blue-700">
                01. Pensado para 3 a 5 años
              </p>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Aprendizaje basado en el juego
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Cada propuesta prioriza el movimiento, la exploración sensorial, el diálogo afectuoso y materiales seguros.
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-display text-sm font-bold text-orange-600">
                02. Listo para usar o imprimir
              </p>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Del diseño directo al salón
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Presenta tus tarjetas en pantalla, imprime sesiones en un clic o descarga los audios de cuentos en formato WAV.
              </p>
            </div>

            <div className="space-y-2">
              <p className="font-display text-sm font-bold text-emerald-700">
                03. Computadora y celular
              </p>
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Contigo en cada rincón
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Planifica desde tu escritorio o toma una foto con tu celular en el aula para recibir sugerencias al instante.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sistema de Instrucciones Pedagógicas oficial */}
      <section
        id="sistema-pedagogico"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 space-y-8">
          <div className="max-w-2xl space-y-2 pb-6 border-b border-slate-100">
            <p className="text-xs font-semibold text-blue-700">
              Marco oficial · Educación Inicial
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
              style={{ textWrap: "balance" }}
            >
              Sistema de Instrucciones Pedagógicas
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Todas las herramientas de AULA MÁGICA siguen seis principios diseñados para acompañar con respeto, inclusión y responsabilidad a docentes de primera infancia.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-7">
            {PEDAGOGICAL_PILLARS.map((pillar) => (
              <div key={pillar.number} className="space-y-2">
                <p className={`font-display text-sm font-bold ${ACCENT_KICKER_CLASSES[pillar.accent]}`}>
                  {pillar.number} {pillar.title}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {pillar.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
