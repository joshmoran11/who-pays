
import React, { useState, useRef, useEffect } from "react";

export function HoldToConfirmButton({
  label,
  onConfirm,
  holdMs = 900,
  disabled = false,
  className = "",
}: {
  label: string;
  onConfirm: () => void;
  holdMs?: number;
  disabled?: boolean;
  className?: string;
}) {
  const [progress, setProgress] = useState(0);
  const [holding, setHolding] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (holding && !disabled) {
      const startTime = Date.now();
      timerRef.current = window.setInterval(() => {
        const elapsed = Date.now() - startTime;
        const newProgress = Math.min((elapsed / holdMs) * 100, 100);
        setProgress(newProgress);

        if (newProgress >= 100) {
          if (timerRef.current) clearInterval(timerRef.current);
          onConfirm();
          setHolding(false);
          setProgress(0);
        }
      }, 16); // ~60fps updates
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setProgress(0);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [holding, disabled, holdMs, onConfirm]);

  return (
    <button
      onMouseDown={() => !disabled && setHolding(true)}
      onMouseUp={() => setHolding(false)}
      onMouseLeave={() => setHolding(false)}
      onTouchStart={() => !disabled && setHolding(true)}
      onTouchEnd={() => setHolding(false)}
      disabled={disabled}
      className={`relative w-full py-5 rounded-2xl font-black text-xs uppercase tracking-widest overflow-hidden transition-all active:scale-95 shadow-xl select-none ${
        disabled 
          ? "bg-slate-800 text-slate-600 border border-slate-700 cursor-not-allowed" 
          : "bg-indigo-600 text-white hover:bg-indigo-500 shadow-indigo-600/20"
      } ${className}`}
    >
      {/* Progress Bar Overlay */}
      <div
        className="absolute left-0 top-0 bottom-0 bg-indigo-400/50 pointer-events-none"
        style={{ 
          width: `${progress}%`,
          transition: holding ? 'none' : 'width 0.2s ease-out'
        }}
      ></div>

      {/* Button Text */}
      <span className="relative z-10 whitespace-nowrap">
        {holding && progress < 100 ? "Hold..." : label}
      </span>
    </button>
  );
}
