import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import loginMusic from "../musicas/17406877-battle-of-the-dragons-8037.mp3";
import cadastroMusic from "../musicas/kaazoom-the-happy-whistler-30-sec-edit-532434.mp3";
import { GameAudioContext, type MusicTrack } from "./useGameAudio.ts";

function AudioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const soundContextRef = useRef<AudioContext | null>(null);
  const currentTrackRef = useRef<MusicTrack>("login");
  const isMutedRef = useRef(true);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolumeState] = useState(0.4);
  const [error, setError] = useState<string | null>(null);

  const setAudioElement = useCallback((audio: HTMLAudioElement | null) => {
    if (audio) {
      audio.volume = 0;
    }

    audioRef.current = audio;
  }, []);

  const toggleSound = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) {
      const message = "O player de música ainda não está pronto.";
      setError(message);
      console.error(message);
      return;
    }

    const shouldMute = !isMutedRef.current;
    isMutedRef.current = shouldMute;
    setIsMuted(shouldMute);
    audio.volume = shouldMute ? 0 : volume;

    if (shouldMute || !audio.paused) {
      return;
    }

    setError(null);
    void audio.play().catch((playError: unknown) => {
      const message = "Não foi possível reproduzir a música de fundo.";
      setError(message);
      console.error(message, playError);
    });
  }, [volume]);

  const setVolume = useCallback((nextVolume: number) => {
    const normalizedVolume = Math.max(0, Math.min(1, nextVolume));
    setVolumeState(normalizedVolume);

    if (!isMutedRef.current && audioRef.current) {
      audioRef.current.volume = normalizedVolume;
    }
  }, []);

  const setMusicTrack = useCallback((track: MusicTrack) => {
    if (currentTrackRef.current === track) {
      return;
    }

    currentTrackRef.current = track;
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    const wasPlaying = !audio.paused;
    audio.src = track === "cadastro" ? cadastroMusic : loginMusic;
    audio.load();

    if (wasPlaying) {
      void audio.play().catch((playError: unknown) => {
        const message = "Não foi possível reproduzir a música desta tela.";
        setError(message);
        console.error(message, playError);
      });
    }
  }, []);

  const playButton = useCallback(() => {
    if (isMutedRef.current) {
      return;
    }

    try {
      const soundContext =
        soundContextRef.current ??
        (soundContextRef.current = new AudioContext());
      const oscillator = soundContext.createOscillator();
      const gain = soundContext.createGain();
      const startTime = soundContext.currentTime;

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(660, startTime);
      oscillator.frequency.exponentialRampToValueAtTime(440, startTime + 0.06);
      gain.gain.setValueAtTime(0.08 * volume, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.07);
      oscillator.connect(gain);
      gain.connect(soundContext.destination);

      if (soundContext.state === "suspended") {
        void soundContext.resume().catch((soundError: unknown) => {
          console.error("Não foi possível ativar o efeito sonoro.", soundError);
        });
      }

      oscillator.start(startTime);
      oscillator.stop(startTime + 0.07);
    } catch (soundError) {
      console.error("Não foi possível reproduzir o efeito sonoro.", soundError);
    }
  }, [volume]);

  const value = useMemo(
    () => ({
      error,
      isMuted,
      volume,
      toggleSound,
      setVolume,
      playButton,
      setMusicTrack,
    }),
    [error, isMuted, volume, toggleSound, setVolume, playButton, setMusicTrack],
  );

  return (
    <GameAudioContext.Provider value={value}>
      {children}
      <audio
        ref={setAudioElement}
        src={loginMusic}
        loop
        preload="auto"
        hidden
        aria-hidden="true"
        onPlay={() => setError(null)}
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
