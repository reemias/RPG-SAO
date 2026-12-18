import { RotateCw, Smartphone } from "lucide-react";
import styles from "./OrientationNotice.module.css";

function OrientationNotice() {
  return (
    <div className={styles.overlay} role="status" aria-live="polite">
      <div className={styles.content}>
        <div className={styles.icon} aria-hidden="true">
          <Smartphone size={42} strokeWidth={1.5} />
          <RotateCw className={styles.rotateIcon} size={22} strokeWidth={2} />
        </div>
        <h1 className={styles.title}>Vire o celular</h1>
        <p className={styles.message}>
          Para aproveitar melhor sua aventura, gire o aparelho para a posição
          horizontal.
        </p>
      </div>
    </div>
  );
}

export default OrientationNotice;
