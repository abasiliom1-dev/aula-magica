import "dotenv/config";
import express, { type Request, type Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const SISTEMA_INSTRUCCIONES_PEDAGOGICAS = `SISTEMA DE INSTRUCCIONES PEDAGÓGICAS OFICIAL DE AULA MÁGICA (EDUCACIÓN INICIAL):
1. ENFOQUE PEDAGÓGICO: Promueve el aprendizaje mediante el juego, la exploración sensorial, la creatividad, la autonomía progresiva, la participación activa y las experiencias significativas.
2. ADECUACIÓN A LA EDAD: Adapta cada propuesta, ritmo y consigna a las características, necesidades e intereses reales de niñas y niños de Educación Inicial (3 a 5 años).
3. INCLUSIÓN: Diseña experiencias accesibles que respeten los diversos ritmos y estilos de aprendizaje, sin discriminación ni etiquetas.
4. RESPONSABILIDAD Y PRIVACIDAD:
   - NO inventes códigos, estándares, desempeños ni documentos curriculares oficiales ni atribuyas tus respuestas a un ministerio u organismo oficial.
   - Diferencia explícitamente las sugerencias pedagógicas orientativas del contenido curricular oficial.
   - Protege la privacidad infantil: no solicites, inventes ni incluyas datos personales identificables de niños o familias.
   - Nunca emitas diagnósticos médicos, clínicos ni psicológicos.
5. LENGUAJE: Redacta siempre en español claro, cálido, respetuoso, inclusivo y profesional para docentes de Educación Inicial.`;

function createGenAIClient(apiVersion = "v1beta"): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error("GEMINI_API_KEY_NOT_CONFIGURED");
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function handleApiError(res: Response, error: unknown, fallbackMessage: string) {
  const message = error instanceof Error ? error.message : String(error);
  console.error("[AULA MÁGICA API Error]:", message);

  if (message.includes("GEMINI_API_KEY_NOT_CONFIGURED")) {
    return res.status(503).json({
      error:
        "No se detectó la clave de Gemini en el servidor. Configura GEMINI_API_KEY en el panel de secretos para habilitar la generación inteligente.",
    });
  }

  if (message.includes("PERMISSION_DENIED") || message.includes("API_KEY_INVALID")) {
    return res.status(403).json({
      error:
        "La clave de Gemini no es válida o no tiene permisos. Verifica tu clave en Settings > Secrets.",
    });
  }

  if (message.includes("RESOURCE_EXHAUSTED") || message.includes("429")) {
    return res.status(429).json({
      error:
        "Se alcanzó el límite temporal de solicitudes. Espera unos segundos e inténtalo de nuevo.",
    });
  }

  if (message.includes("INVALID_ARGUMENT") || message.includes("400")) {
    return res.status(400).json({
      error:
        "No pudimos procesar la solicitud con los parámetros enviados. Intenta con un texto más breve o cambia la voz.",
    });
  }

  return res.status(500).json({
    error: `${fallbackMessage}. Intenta nuevamente en unos momentos.`,
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ ok: true, app: "AULA MÁGICA" });
  });

  // 1. Crear actividades de Educación Inicial
  app.post("/api/activities/generate", async (req: Request, res: Response) => {
    try {
      const { edad, area, tema, duracion, enfoque } = req.body as {
        edad?: string;
        area?: string;
        tema?: string;
        duracion?: string;
        enfoque?: string;
      };

      if (!tema || !tema.trim()) {
        return res.status(400).json({
          error: "Por favor indica un tema o interés de los niños para crear la actividad.",
        });
      }

      const ai = createGenAIClient();
      const prompt = `Diseña una sesión de aprendizaje lúdica, creativa y práctica para Educación Inicial.
Datos de la solicitud:
- Edad de los niños: ${edad || "4 años"}
- Área pedagógica: ${area || "Comunicación y expresión"}
- Tema o proyecto de interés: ${tema.trim()}
- Duración aproximada: ${duracion || "45 minutos"}
- Necesidad o detalle adicional del aula: ${enfoque?.trim() || "Grupo diverso y participativo con aprendizaje basado en el juego"}

Asegúrate de ofrecer una competencia como sugerencia pedagógica orientativa (sin inventar códigos o normativa curricular oficial) e incluir materiales seguros, desarrollo participativo, adaptación inclusiva y evidencia de evaluación observable.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `${SISTEMA_INSTRUCCIONES_PEDAGOGICAS}

FUNCIÓN CREAR ACTIVIDADES:
Genera propuestas completas con propósito de aprendizaje, competencia orientativa (aclarando que es una sugerencia pedagógica no oficial y sin inventar códigos ministeriales), materiales seguros y accesibles, desarrollo por momentos (inicio, desarrollo con adaptación inclusiva, cierre) y evaluación formativa mediante evidencias observables.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              titulo: { type: Type.STRING, description: "Título creativo y atractivo de la actividad" },
              proposito: { type: Type.STRING, description: "Propósito de aprendizaje en 1 o 2 oraciones" },
              competencia: {
                type: Type.STRING,
                description:
                  "Orientación pedagógica sugerida (sin inventar códigos ni citar documentos curriculares oficiales)",
              },
              materiales: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Lista de 4 a 7 materiales seguros, no tóxicos y accesibles",
              },
              inicio: {
                type: Type.OBJECT,
                properties: {
                  duracion: { type: Type.STRING },
                  descripcion: { type: Type.STRING },
                  preguntasGuia: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["duracion", "descripcion", "preguntasGuia"],
              },
              desarrollo: {
                type: Type.OBJECT,
                properties: {
                  duracion: { type: Type.STRING },
                  descripcion: { type: Type.STRING },
                  adaptacionInclusiva: { type: Type.STRING },
                },
                required: ["duracion", "descripcion", "adaptacionInclusiva"],
              },
              cierre: {
                type: Type.OBJECT,
                properties: {
                  duracion: { type: Type.STRING },
                  descripcion: { type: Type.STRING },
                  evidenciaAprendizaje: { type: Type.STRING },
                },
                required: ["duracion", "descripcion", "evidenciaAprendizaje"],
              },
              consejoDocente: {
                type: Type.STRING,
                description: "Un consejo práctico y afectuoso para acompañar al grupo",
              },
            },
            required: [
              "titulo",
              "proposito",
              "competencia",
              "materiales",
              "inicio",
              "desarrollo",
              "cierre",
              "consejoDocente",
            ],
          },
        },
      });

      const data = JSON.parse((response.text ?? "{}").trim());
      return res.json(data);
    } catch (error) {
      return handleApiError(res, error, "No se pudo generar la actividad pedagógica");
    }
  });

  // 2. Materiales didácticos
  app.post("/api/materials/generate", async (req: Request, res: Response) => {
    try {
      const { tipo, edad, tema, cantidad } = req.body as {
        tipo?: string;
        edad?: string;
        tema?: string;
        cantidad?: number;
      };

      if (!tema || !tema.trim()) {
        return res.status(400).json({
          error: "Escribe un tema para elaborar el material didáctico.",
        });
      }

      const ai = createGenAIClient();
      const itemCount = Math.min(Math.max(Number(cantidad) || 4, 3), 6);

      const prompt = `Elabora un recurso didáctico listo para usar en el aula de Educación Inicial.
- Tipo de material: ${tipo || "Tarjetas ilustradas"}
- Edad objetivo: ${edad || "4 años"}
- Tema central: ${tema.trim()}
- Cantidad de tarjetas, escenas o bloques: ${itemCount}

El lenguaje debe ser dulce, rítmico, comprensible para niños pequeños, con sugerencias de materiales seguros y apropiados para la primera infancia.`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `${SISTEMA_INSTRUCCIONES_PEDAGOGICAS}

FUNCIÓN MATERIALES DIDÁCTICOS:
Elabora recursos creativos, inclusivos, seguros (sin piezas pequeñas riesgosas, objetos punzantes ni materiales tóxicos) y apropiados para Educación Inicial. Incluye pistas visuales claras y preguntas abiertas que promuevan la participación y el diálogo.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              titulo: { type: Type.STRING },
              subtitulo: { type: Type.STRING },
              instruccionesDocente: { type: Type.STRING },
              elementos: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    titulo: { type: Type.STRING },
                    contenido: { type: Type.STRING },
                    pistaVisual: {
                      type: Type.STRING,
                      description: "Qué dibujo o elemento visual seguro elaborar o mostrar al niño",
                    },
                    preguntaNinos: {
                      type: Type.STRING,
                      description: "Pregunta abierta y breve para conversar con el grupo",
                    },
                    colorSugerido: {
                      type: Type.STRING,
                      description: "Exactamente uno de: azul, naranja, verde",
                    },
                  },
                  required: ["titulo", "contenido", "pistaVisual", "preguntaNinos", "colorSugerido"],
                },
              },
              actividadComplementaria: { type: Type.STRING },
            },
            required: [
              "titulo",
              "subtitulo",
              "instruccionesDocente",
              "elementos",
              "actividadComplementaria",
            ],
          },
        },
      });

      const data = JSON.parse((response.text ?? "{}").trim());
      return res.json(data);
    } catch (error) {
      return handleApiError(res, error, "No se pudo crear el material didáctico");
    }
  });

  // 3. Convertir texto a voz (Gemini TTS en v1beta)
  app.post("/api/tts/generate", async (req: Request, res: Response) => {
    try {
      const { text, voiceName, style } = req.body as {
        text?: string;
        voiceName?: string;
        style?: string;
      };

      if (!text || !text.trim()) {
        return res.status(400).json({
          error: "Escribe o pega un texto para convertirlo en audio.",
        });
      }

      const allowedVoices = ["Kore", "Puck", "Zephyr", "Charon", "Fenrir"];
      const selectedVoice = allowedVoices.includes(voiceName ?? "") ? voiceName! : "Kore";
      const cleanStyle =
        style?.trim() ||
        "Voz cálida, clara, amigable y expresiva en español para niñas y niños de Educación Inicial";

      const ai = createGenAIClient("v1beta");
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: text.trim().slice(0, 2500),
                speechMetadata: {
                  style: cleanStyle,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: selectedVoice },
            },
          },
        },
      });

      const audioPart = response.candidates?.[0]?.content?.parts?.find(
        (part) => part.inlineData?.data
      );
      const base64Audio = audioPart?.inlineData?.data;
      const responseMimeType = audioPart?.inlineData?.mimeType || "audio/wav";

      if (!base64Audio) {
        return res.status(502).json({
          error: "El servicio de voz no devolvió datos de audio. Intenta con un texto más corto.",
        });
      }

      return res.json({
        audioBase64: base64Audio,
        mimeType: responseMimeType,
        voiceName: selectedVoice,
      });
    } catch (error) {
      return handleApiError(res, error, "No se pudo generar el audio");
    }
  });

  // 4. Analizar imágenes pedagógicamente
  app.post("/api/images/analyze", async (req: Request, res: Response) => {
    try {
      const { imageBase64, mimeType, focusArea, contexto } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        focusArea?: string;
        contexto?: string;
      };

      if (!imageBase64 || !mimeType) {
        return res.status(400).json({
          error: "Selecciona o sube una imagen para realizar el análisis pedagógico.",
        });
      }

      const cleanBase64 = imageBase64.includes(",")
        ? imageBase64.split(",")[1]
        : imageBase64;

      const focusDescriptions: Record<string, string> = {
        dibujo_infantil:
          "Observación pedagógica respetuosa de dibujo o expresión plástica infantil: trazos, uso del color, exploración espacial, expresividad y preguntas abiertas para conversar con el niño sin juzgar ni diagnosticar.",
        espacio_aula:
          "Evaluación pedagógica de ambiente o sector del aula de Educación Inicial: orden visual, accesibilidad a la altura del niño, seguridad y oportunidades de juego autónomo.",
        material_concreto:
          "Observación de material didáctico o evidencia de juego manipulativo: qué habilidades lúdicas estimula y cómo enriquecer su uso de manera inclusiva.",
        libre:
          "Observación pedagógica integral enfocada en oportunidades de aprendizaje significativas para primera infancia.",
      };

      const ai = createGenAIClient();
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: cleanBase64,
              },
            },
            {
              text: `Analiza esta imagen desde la mirada de una docente de Educación Inicial.
Enfoque solicitado: ${focusDescriptions[focusArea || "dibujo_infantil"] || focusDescriptions.libre}
Contexto adicional del docente: ${contexto?.trim() || "Sin contexto adicional"}

Brinda una observación cálida, positiva, respetuosa de la infancia, sin diagnósticos clínicos ni datos personales identificables, diferenciando tus sugerencias orientativas del currículo oficial.`,
            },
          ],
        },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `${SISTEMA_INSTRUCCIONES_PEDAGOGICAS}

FUNCIÓN ANALIZAR IMÁGENES:
Ofrece observaciones pedagógicas respetuosas y sugerencias educativas concretas SIN emitir diagnósticos médicos, psicológicos ni etiquetas sobre el desarrollo. Si aparecieran personas o nombres visibles en la fotografía, omite cualquier dato identificable y céntrate exclusivamente en los elementos pedagógicos, materiales, trazos o disposición espacial.`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              tituloObservacion: { type: Type.STRING },
              descripcionVisual: { type: Type.STRING },
              fortalezasObservadas: { type: Type.ARRAY, items: { type: Type.STRING } },
              habilidadesTrabajadas: { type: Type.ARRAY, items: { type: Type.STRING } },
              preguntasParaDialogar: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3 o 4 preguntas abiertas y afectuosas para hacerles a los niños",
              },
              sugerenciasPedagogicas: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              "tituloObservacion",
              "descripcionVisual",
              "fortalezasObservadas",
              "habilidadesTrabajadas",
              "preguntasParaDialogar",
              "sugerenciasPedagogicas",
            ],
          },
        },
      });

      const data = JSON.parse((response.text ?? "{}").trim());
      return res.json(data);
    } catch (error) {
      return handleApiError(res, error, "No se pudo analizar la imagen");
    }
  });

  // Frontend serving (Vite dev middleware in dev, static dist in production)
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Aplicación no compilada.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AULA MÁGICA ejecutándose en http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Error fatal iniciando AULA MÁGICA:", err);
  process.exit(1);
});
