export type ScreenId =
  | "home"
  | "activities"
  | "materials"
  | "tts"
  | "images";

export interface ActivityMomentInicio {
  duracion: string;
  descripcion: string;
  preguntasGuia: string[];
}

export interface ActivityMomentDesarrollo {
  duracion: string;
  descripcion: string;
  adaptacionInclusiva: string;
}

export interface ActivityMomentCierre {
  duracion: string;
  descripcion: string;
  evidenciaAprendizaje: string;
}

export interface GeneratedActivity {
  id?: string;
  edad?: string;
  area?: string;
  titulo: string;
  proposito: string;
  competencia: string;
  materiales: string[];
  inicio: ActivityMomentInicio;
  desarrollo: ActivityMomentDesarrollo;
  cierre: ActivityMomentCierre;
  consejoDocente: string;
}

export interface MaterialElement {
  titulo: string;
  contenido: string;
  pistaVisual: string;
  preguntaNinos: string;
  colorSugerido: "azul" | "naranja" | "verde" | string;
}

export interface GeneratedMaterial {
  id?: string;
  tipo?: string;
  edad?: string;
  titulo: string;
  subtitulo: string;
  instruccionesDocente: string;
  elementos: MaterialElement[];
  actividadComplementaria: string;
}

export interface GeneratedAudioClip {
  id: string;
  text: string;
  voiceName: string;
  style: string;
  audioUrl: string;
  createdAt: string;
}

export interface ImageAnalysisResult {
  tituloObservacion: string;
  descripcionVisual: string;
  fortalezasObservadas: string[];
  habilidadesTrabajadas: string[];
  preguntasParaDialogar: string[];
  sugerenciasPedagogicas: string[];
}
