import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import backgroundMusic from "../musicas/17406877-battle-of-the-dragons-8037.mp3";
import { GameAudioContext } from "./useGameAudio.ts";

function AudioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setAudioElement = useCallback((audio: HTMLAudioElement | null) => {
    if (audio) {
      audio.volume = 0.4;
    }

    audioRef.current = audio;
  }, []);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) {
      const message = "O player de música ainda não está pronto.";
      setError(message);
      console.error(message);
      return;
    }

    if (!audio.paused) {
      audio.pause();
      return;
    }

    setError(null);
    void audio.play().catch((playError: unknown) => {
      const message = "Não foi possível reproduzir a música de fundo.";
      setError(message);
      console.error(message, playError);
    });
  }, []);

  const value = useMemo(
    () => ({ isPlaying, error, toggleMusic }),
    [isPlaying, error, toggleMusic],
  );

  return (
    <GameAudioContext.Provider value={value}>
      {children}
      <audio
        ref={setAudioElement}
        src={backgroundMusic}
        loop
        preload="auto"
        hidden
        aria-hidden="true"
        onPlay={() => {
          setIsPlaying(true);
          setError(null);
        }}
        onPause={() => setIsPlaying(false)}
        onError={(event: SyntheticEvent<HTMLAudioElement>) => {
          const audioError = event.currentTarget.error;
          const message = `Não foi possível carregar a música de fundo (código ${audioError?.code ?? "desconhecido"}).`;
          setError(message);
          console.error(message, audioError);
        }}
      />
    </GameAudioContext.Provider>
  );
}

export default AudioProvider;
