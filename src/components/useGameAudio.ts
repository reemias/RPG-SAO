import { createContext, useContext } from "react";

export type GameAudio = {
  isPlaying: boolean;
  error: string | null;
  toggleMusic: () => void;
};

export const GameAudioContext = createContext<GameAudio | null>(null);

export function useGameAudio() {
  const context = useContext(GameAudioContext);

  if (!context) {
    throw new Error("useGameAudio deve ser usado dentro de AudioProvider.");
  }

  return context;
}
