import { useState, useCallback } from "react";
import { Navbar } from "./components/Navbar";
import { HomeScreen } from "./components/HomeScreen";
import { ActivitiesScreen } from "./components/ActivitiesScreen";
import { MaterialsScreen } from "./components/MaterialsScreen";
import { TtsScreen } from "./components/TtsScreen";
import { ImageAnalysisScreen } from "./components/ImageAnalysisScreen";
import type { ScreenId } from "./types";

export default function App() {
  const [activeScreen, setActiveScreen] = useState<ScreenId>("home");
  const [ttsDraftText, setTtsDraftText] = useState<string>("");

  const handleNavigate = useCallback((screen: ScreenId) => {
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleSendToTts = useCallback((text: string) => {
    setTtsDraftText(text);
    setActiveScreen("tts");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleConsumeTtsDraft = useCallback(() => {
    setTtsDraftText("");
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar activeScreen={activeScreen} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activeScreen === "home" && <HomeScreen onNavigate={handleNavigate} />}
        {activeScreen === "activities" && (
          <ActivitiesScreen
            onNavigate={handleNavigate}
            onSendToTts={handleSendToTts}
          />
        )}
        {activeScreen === "materials" && (
          <MaterialsScreen
            onNavigate={handleNavigate}
            onSendToTts={handleSendToTts}
          />
        )}
        {activeScreen === "tts" && (
          <TtsScreen
            onNavigate={handleNavigate}
            initialText={ttsDraftText}
            onConsumeInitialText={handleConsumeTtsDraft}
          />
        )}
        {activeScreen === "images" && (
          <ImageAnalysisScreen onNavigate={handleNavigate} />
        )}
      </main>

      <footer className="no-print bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <p className="font-display font-semibold text-slate-700">
            AULA MÁGICA · Educación Inicial
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate("activities")}
              className="hover:text-blue-700 transition-colors cursor-pointer"
            >
              Crear actividades
            </button>
            <button
              type="button"
              onClick={() => handleNavigate("materials")}
              className="hover:text-orange-600 transition-colors cursor-pointer"
            >
              Materiales didácticos
            </button>
            <button
              type="button"
              onClick={() => handleNavigate("tts")}
              className="hover:text-emerald-700 transition-colors cursor-pointer"
            >
              Texto a voz
            </button>
            <button
              type="button"
              onClick={() => handleNavigate("images")}
              className="hover:text-blue-700 transition-colors cursor-pointer"
            >
              Analizar imágenes
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
