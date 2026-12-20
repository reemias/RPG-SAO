import { useEffect, useState } from "react";
import { LogOut, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CharacterShowcase from "../../components/CharacterShowcase";
import ThreeScene from "../../components/ThreeScene";
import {
  ApiError,
  getCharacterProfile,
  logoutUser,
  rollCharacterClass,
  rollCharacterRace,
  type CharacterProfile,
} from "../../services/api";
import style from "./personagem.module.css";

const races = [
  "slime",
  "goblin",
  "duende",
  "humano",
  "anão",
  "demônio",
  "anjo",
  "orc",
  "homem lagarto",
  "espantalho",
];
const classes = ["mago", "ferreiro", "guerreiro", "arqueiro", "curandeiro"];

type SetupPhase = "loading" | "intro" | "reveal";

export default function Personagem() {
  const navigate = useNavigate();
  const [character, setCharacter] = useState<CharacterProfile | null>(null);
  const [phase, setPhase] = useState<SetupPhase>("loading");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    getCharacterProfile()
      .then((profile) => {
        if (!active) return;
        if (profile.race && profile.characterClass) {
          navigate("/vila", { replace: true });
          return;
        }
        setCharacter(profile);
        setPhase("intro");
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
            : "Não foi possível carregar seu perfil.",
        );
        setPhase("intro");
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const receiveBlessing = async () => {
    setBusy(true);
    setError("");
    try {
      let updated = character;
      if (!updated?.race) {
        setMessage("O gato está rolando a lista de raças...");
        updated = await rollCharacterRace();
        setCharacter(updated);
      }

      if (!updated.characterClass) {
        setMessage("A raça foi abençoada. Agora o gato rola as classes...");
        updated = await rollCharacterClass();
        setCharacter(updated);
      }

      setPhase("reveal");
      setMessage("A bênção foi concedida. Este destino agora faz parte do seu perfil.");
    } catch (blessingError: unknown) {
      if (blessingError instanceof ApiError && blessingError.status === 401) {
        navigate("/login", { replace: true });
        return;
      }
      setError(
        blessingError instanceof Error
          ? blessingError.message
          : "A bênção falhou. Tente novamente.",
      );
    } finally {
      setBusy(false);
    }
  };

  const leaveGame = async () => {
    setBusy(true);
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
      setBusy(false);
    }
  };

  return (
    <main className={style.page}>
      <header className={style.header}>
        <div className={style.logo}>
          <Sparkles size={22} />
          <span>THE WHORD OF SHADOW</span>
        </div>
        <button
          className={style.logout}
          type="button"
          onClick={leaveGame}
          disabled={busy}
        >
          <LogOut size={17} />
          SAIR
        </button>
      </header>

      <section className={style.content} aria-labelledby="blessing-title">
        <div className={style.intro}>
          <p className={style.eyebrow}>ANTES DE ENTRAR NO REINO</p>
          <h1 id="blessing-title">A bênção do destino</h1>
          <p className={style.description}>
            Uma das três divindades deste universo veio escolher quem você será.
          </p>
        </div>

        <div className={style.oracleLayout}>
          <div className={style.oraclePanel}>
            <ThreeScene kind="oracle" />
            <span className={style.oracleName}>O GATO, GUARDIÃO DO DESTINO</span>
            <blockquote>
              “Seja bem-vindo. Vou abençoá-lo com uma raça e uma classe. E sim:
              você não poderá escolher; então, aprenda a evoluir seu
              personagem.”
            </blockquote>
          </div>

          <div className={style.selectionPanel}>
            {phase === "loading" ? (
              <p className={style.status} role="status">
                Consultando seu perfil...
              </p>
            ) : (
              <>
                <h2>SUA JORNADA COMEÇA AQUI</h2>
                <p className={style.hint}>
                  O destino será sorteado e salvo automaticamente no seu perfil.
                </p>

                <div className={style.catalog}>
                  <span>RAÇAS NO DESTINO</span>
                  <div className={style.chips}>
                    {races.map((race) => (
                      <span key={race} className={style.chip}>
                        {race}
                      </span>
                    ))}
                  </div>
                </div>

                <div className={style.catalog}>
                  <span>CLASSES NO DESTINO</span>
                  <div className={style.chips}>
                    {classes.map((characterClass) => (
                      <span key={characterClass} className={style.chip}>
                        {characterClass}
                      </span>
                    ))}
                  </div>
                </div>

                {(phase === "reveal" || character?.race) && (
                  <div className={style.characterReveal}>
                    <CharacterShowcase
                      race={character?.race ?? ""}
                      characterClass={character?.characterClass ?? ""}
                    />
                    <div className={style.stats}>
                      <div>
                        <span>RAÇA</span>
                        <strong>{character?.race ?? "Aguardando sorteio"}</strong>
                      </div>
                      <div>
                        <span>CLASSE</span>
                        <strong>
                          {character?.characterClass ?? "Aguardando sorteio"}
                        </strong>
                      </div>
                    </div>
                  </div>
                )}

                {message && (
                  <p className={style.status} role="status">
                    {message}
                  </p>
                )}
                {error && (
                  <p className={style.error} role="alert">
                    {error}
                  </p>
                )}

                {phase === "reveal" ? (
                  <button
                    className={style.primaryButton}
                    type="button"
                    onClick={() => navigate("/vila")}
                  >
                    RENASCER
                  </button>
                ) : (
                  <button
                    className={style.primaryButton}
                    type="button"
                    onClick={receiveBlessing}
                    disabled={busy}
                  >
                    {busy
                      ? "O DESTINO ESTÁ SENDO DECIDIDO..."
                      : character?.race
                        ? "RECEBER MINHA CLASSE"
                        : "RECEBER MINHA BÊNÇÃO"}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
