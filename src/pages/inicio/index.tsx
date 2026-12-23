import { lazy, Suspense, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Flame, LogIn, Shield, Sword, Swords } from "lucide-react";
import { useGameStore } from "./gameStore";
import style from "./inicio.module.css";

const GameScene = lazy(() => import("./GameScene"));

function Inicio() {
  const navigate = useNavigate();
  const hp = useGameStore((state) => state.hp);
  const stamina = useGameStore((state) => state.stamina);
  const magicka = useGameStore((state) => state.magicka);
  const heading = useGameStore((state) => state.heading);
  const activeSlot = useGameStore((state) => state.activeSlot);
  const moving = useGameStore((state) => state.moving);
  const reset = useGameStore((state) => state.reset);

  useEffect(() => {
    reset();
  }, [reset]);

  const compassTicks = ["W", "NW", "N", "NE", "E", "SE", "S", "SW"];

  return (
    <main className={style.ContainerInicio}>
      <div className={style.canvasContainer}>
        <Suspense fallback={null}>
          <GameScene />
        </Suspense>
      </div>

      <div className={style.topHud}>
        <div className={style.statusBars}>
          <div className={style.bar}>
            <span className={style.healthFill} style={{ width: `${hp}%` }} />
          </div>
          <div className={style.bar}>
            <span
              className={style.staminaFill}
              style={{ width: `${stamina}%` }}
            />
          </div>
          <div className={style.bar}>
            <span
              className={style.magickaFill}
              style={{ width: `${magicka}%` }}
            />
          </div>
        </div>

        <div className={style.compass}>
          <div className={style.compassDiamond} />
          <div className={style.compassTrack}>
            <div
              className={style.compassTape}
              style={{
                transform: `translateX(-${(heading / 360) * 100}%)`,
              }}
            >
              {compassTicks.map((label, index) => (
                <span key={index} className={label === "N" ? style.north : ""}>
                  {label}
                </span>
              ))}
            </div>
            <div className={style.compassCenterMark}>▼</div>
          </div>
          <div className={style.compassDiamond} />
        </div>
      </div>

      <header className={style.topBar}>
        <div className={style.brand}>
          <Swords size={22} />
          <span>THE WHORD OF SHADOW</span>
        </div>
        <button
          className={style.exitButton}
          type="button"
          onClick={() => navigate("/login", { replace: true })}
        >
          <LogIn size={16} />
          SAIR
        </button>
      </header>

      <div
        className={`${style.centerPrompt} ${moving ? style.hiddenPrompt : ""}`}
      >
        <p>Você ainda joga sozinho?</p>
        <small>
          WASD para andar · Shift para correr · Mouse para girar câmera
        </small>
      </div>

      <div className={style.bottomHud}>
        <div className={style.hotbarGroup}>
          {[0, 1].map((slot) => (
            <div
              key={slot}
              className={`${style.slot} ${style.fireSlot} ${
                activeSlot === slot ? style.selectedSlot : ""
              }`}
            >
              <Flame size={24} />
              <span className={style.keyHint}>{slot + 1}</span>
            </div>
          ))}
          <div
            className={`${style.slot} ${style.activeSlot} ${
              activeSlot === 2 ? style.selectedSlot : ""
            }`}
          >
            <Sword size={24} />
            <span className={style.keyHint}>3</span>
          </div>
          <div className={`${style.slot} ${style.slotPlus}`}>
            <span>+</span>
            <span className={style.keyHint}>4</span>
          </div>
        </div>

        <div className={style.hotbarGroup}>
          {[0, 1].map((slot) => (
            <div key={slot} className={`${style.slot} ${style.fireSlot}`}>
              <Flame size={24} />
            </div>
          ))}
          <div className={`${style.slot} ${style.activeSlot}`}>
            <Shield size={24} />
          </div>
        </div>
      </div>
    </main>
  );
}

export default Inicio;
