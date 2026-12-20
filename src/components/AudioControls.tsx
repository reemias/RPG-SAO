import { Volume2, VolumeX } from "lucide-react";
import { useGameAudio } from "./useGameAudio.ts";
import styles from "./AudioControls.module.css";

function AudioControls() {
  const { error, isMuted, volume, toggleSound, setVolume } = useGameAudio();

  return (
    <div className={styles.controls}>
      <button
        className={styles.toggle}
        type="button"
        aria-label={isMuted ? "Ativar som" : "Desativar som"}
        aria-pressed={!isMuted}
        onClick={toggleSound}
      >
        {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
      </button>
      <label className={styles.volumeControl}>
        <span className={styles.label}>Volume</span>
        <input
          aria-label="Volume do som"
          className={styles.slider}
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={(event) => setVolume(Number(event.target.value))}
        />
        <span className={styles.value}>{Math.round(volume * 100)}%</span>
      </label>
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

export default AudioControls;
