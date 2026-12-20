import { useEffect, useState } from "react";
import { LogOut, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ThreeScene from "../../components/ThreeScene";
import {
  ApiError,
  getCharacterProfile,
  logoutUser,
  type CharacterProfile,
} from "../../services/api";
import style from "./vila.module.css";

export default function Vila() {
  const navigate = useNavigate();
  const [character, setCharacter] = useState<CharacterProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    getCharacterProfile()
      .then((profile) => {
        if (!active) return;
        if (!profile.race || !profile.characterClass) {
          navigate("/personagem", { replace: true });
          return;
        }
        setCharacter(profile);
        setLoading(false);
      })
      .catch((loadError: unknown) => {
        if (!active) return;
        if (loadError instanceof ApiError && loadError.status === 401) {
          navigate("/login", { replace: true });
          return;
        }
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Não foi possível carregar o personagem.",
        );
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const leaveGame = async () => {
    setLoggingOut(true);
    setError("");
    try {
      await logoutUser();
      navigate("/login", { replace: true });
    } catch (logoutError: unknown) {
      setError(
        logoutError instanceof Error
          ? logoutError.message
          : "Não foi possível encerrar a sessão.",
      );
      setLoggingOut(false);
    }
  };

  return (
    <main className={style.page}>
      <header className={style.header}>
        <div>
          <span className={style.eyebrow}>THE WHORD OF SHADOW</span>
          <h1>Vila do Recomeço</h1>
        </div>
        <div className={style.actions}>
          <button
            className={style.roomButton}
            type="button"
            onClick={() => navigate("/inicio")}
          >
            <Users size={17} />
            SALA ONLINE
          </button>
          <button
            className={style.logoutButton}
            type="button"
            onClick={leaveGame}
            disabled={loggingOut}
          >
            <LogOut size={17} />
            {loggingOut ? "SAINDO..." : "SAIR"}
          </button>
        </div>
      </header>

      <section className={style.gameContent} aria-label="Vila de RPG">
        <div className={style.sceneFrame}>
          <ThreeScene
            kind="village"
            race={character?.race}
            characterClass={character?.characterClass}
          />
          {loading && (
            <p className={style.loading} role="status">
              Carregando seu personagem...
            </p>
          )}
        </div>
        <aside className={style.characterCard}>
          <p className={style.eyebrow}>SUA JORNADA COMEÇOU</p>
          <h2>{character?.race ?? "Aventureiro"}</h2>
          <p>
            Classe: <strong>{character?.characterClass ?? "—"}</strong>
          </p>
          <p className={style.description}>
            Você renasceu nesta vila. Explore o cenário e prepare-se para as
            próximas etapas da aventura.
          </p>
          <button
            className={style.roomButton}
            type="button"
            onClick={() => navigate("/inicio")}
          >
            <Users size={17} />
            VER JOGADORES ONLINE
          </button>
          {error && (
            <p className={style.error} role="alert">
              {error}
            </p>
          )}
        </aside>
      </section>
    </main>
  );
}
