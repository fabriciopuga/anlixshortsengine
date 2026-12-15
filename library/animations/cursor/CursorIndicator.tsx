import React from "react";

export interface CursorIndicatorProps {
  x: number;
  y: number;
  visible?: boolean;
}

/**
 * Cursor Indicator — RESERVADO EXCLUSIVAMENTE PARA GRAVAÇÕES REAIS DE TELA.
 * Conforme as diretrizes da Universidade Anlix (production-rules.json),
 * NÃO utilizar cursor simulado sobre capturas estáticas.
 */
export const CursorIndicator: React.FC<CursorIndicatorProps> = ({ x, y, visible = false }) => {
  if (!visible) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        width: 24,
        height: 24,
        borderRadius: "50%",
        border: "2.5px solid #FAF7E8",
        backgroundColor: "rgba(124, 179, 22, 0.35)",
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
      }}
    />
  );
};

