import type { ScreenId } from "./types";

export const ILLUSTRATIONS = {
  hero: "/src/assets/images/hero_aula_magica_1796012235822.jpg",
  activities: "/src/assets/images/card_crear_actividades_1796012236469.jpg",
  materials: "/src/assets/images/card_materiales_didacticos_1796012236839.jpg",
  tts: "/src/assets/images/card_texto_a_voz_1796012237523.jpg",
  images: "/src/assets/images/card_analizar_imagenes_1796012237542.jpg",
} as const;

export interface ModuleCardMeta {
  id: Exclude<ScreenId, "home">;
  title: string;
  kicker: string;
  description: string;
  ctaLabel: string;
  image: string;
  imageAlt: string;
  accent: "blue" | "orange" | "green";
}

export const MODULE_CARDS: ModuleCardMeta[] = [
  {
    id: "activities",
    title: "Crear actividades",
    kicker: "Planificación · 3 a 5 años",
    description:
      "Diseña sesiones lúdicas completas con inicio, desarrollo, cierre y materiales seguros adaptados a la edad de tu grupo.",
    ctaLabel: "Crear actividad",
    image: ILLUSTRATIONS.activities,
    imageAlt:
      "Ilustración infantil de bloques de madera, acuarelas, tijeras y un sol sonriente",
    accent: "blue",
  },
  {
    id: "materials",
    title: "Materiales didácticos",
    kicker: "Cuentos · Tarjetas · Rimas",
    description:
      "Elabora tarjetas ilustradas, cuentos breves, canciones y fichas listas para proyectar, narrar o imprimir en clase.",
    ctaLabel: "Explorar materiales",
    image: ILLUSTRATIONS.materials,
    imageAlt:
      "Ilustración infantil de un libro abierto con tarjetas de árbol y mariposa, crayones y figuras geométricas",
    accent: "orange",
  },
  {
    id: "tts",
    title: "Convertir texto a voz",
    kicker: "Narración · Rutinas · Audio",
    description:
      "Transforma cuentos, saludos de bienvenida y consignas en audios cálidos y expresivos para acompañar cada momento del día.",
    ctaLabel: "Convertir a voz",
    image: ILLUSTRATIONS.tts,
    imageAlt:
      "Ilustración infantil de un pajarito azul y naranja cantando sobre un libro abierto con notas musicales",
    accent: "green",
  },
  {
    id: "images",
    title: "Analizar imágenes",
    kicker: "Dibujos · Espacios · Evidencias",
    description:
      "Sube dibujos infantiles o fotos de rincones del aula para recibir observaciones pedagógicas y preguntas para dialogar.",
    ctaLabel: "Analizar imagen",
    image: ILLUSTRATIONS.images,
    imageAlt:
      "Ilustración infantil de un dibujo con crayones de una casa y arcoíris junto a una lupa de madera",
    accent: "blue",
  },
];

export const NAV_ITEMS: { id: ScreenId; label: string }[] = [
  { id: "home", label: "Inicio" },
  { id: "activities", label: "Actividades" },
  { id: "materials", label: "Materiales" },
  { id: "tts", label: "Texto a voz" },
  { id: "images", label: "Imágenes" },
];

export interface PedagogicalPillar {
  number: string;
  title: string;
  summary: string;
  accent: "blue" | "orange" | "green";
}

export const PEDAGOGICAL_PILLARS: PedagogicalPillar[] = [
  {
    number: "01.",
    title: "Enfoque pedagógico",
    summary:
      "Promueve el aprendizaje mediante el juego, la exploración, la creatividad, la autonomía, la participación y las experiencias significativas.",
    accent: "blue",
  },
  {
    number: "02.",
    title: "Adecuación a la edad",
    summary:
      "Adapta actividades, tiempos y materiales a niños de 3 a 5 años considerando sus características, necesidades e intereses.",
    accent: "orange",
  },
  {
    number: "03.",
    title: "Inclusión y respeto",
    summary:
      "Ofrece experiencias accesibles que valoran los distintos ritmos y estilos de aprendizaje sin discriminación ni etiquetas.",
    accent: "green",
  },
  {
    number: "04.",
    title: "Criterios por función",
    summary:
      "Actividades con propósito y evaluación observable, materiales seguros, audios expresivos y análisis visual sin diagnósticos clínicos.",
    accent: "blue",
  },
  {
    number: "05.",
    title: "Responsabilidad y privacidad",
    summary:
      "No inventa competencias ni normativa oficial, distingue sugerencias orientativas del currículo vigente y protege la privacidad infantil.",
    accent: "orange",
  },
  {
    number: "06.",
    title: "Lenguaje docente",
    summary:
      "Comunica todo en español claro, respetuoso, inclusivo y profesional para acompañar el trabajo diario en Educación Inicial.",
    accent: "green",
  },
];

