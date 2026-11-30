import { useState } from "react";
import { BookOpen } from "lucide-react";

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  accent?: "blue" | "orange" | "green";
}

const FALLBACK_STYLES = {
  blue: "bg-gradient-to-br from-blue-50 via-white to-sky-100 text-blue-700",
  orange: "bg-gradient-to-br from-orange-50 via-white to-amber-100 text-orange-700",
  green: "bg-gradient-to-br from-emerald-50 via-white to-green-100 text-emerald-700",
};

export function SafeImage({
  src,
  alt,
  className = "",
  fallbackTitle = "Ilustración educativa",
  accent = "blue",
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center p-6 text-center ${FALLBACK_STYLES[accent]} ${className}`}
      >
        <BookOpen className="w-10 h-10 mb-2 opacity-80" strokeWidth={1.75} />
        <span className="font-display text-sm font-semibold">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
