import { createContext, useContext } from "react";

export type MusicTrack = "login" | "cadastro";

export type GameAudio = {
  error: string | null;
  isMuted: boolean;
  volume: number;
  toggleSound: () => void;
  setVolume: (volume: number) => void;
  playButton: () => void;
  setMusicTrack: (track: MusicTrack) => void;
};

export const GameAudioContext = createContext<GameAudio | null>(null);

export function useGameAudio() {
  const context = useContext(GameAudioContext);

  if (!context) {
    throw new Error("useGameAudio deve ser usado dentro de AudioProvider.");
  }

  return context;
}
