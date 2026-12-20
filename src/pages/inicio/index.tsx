import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Swords, Users } from "lucide-react";
import {
  ApiError,
  getCharacterProfile,
  getRoomWebSocketUrl,
  logoutUser,
} from "../../services/api";
import style from "./inicio.module.css";

interface RoomPlayer {
  nick: string;
  joinedAt: string;
}

type ConnectionStatus = "connecting" | "connected" | "reconnecting";

function isRoomPlayer(value: unknown): value is RoomPlayer {
  return (
    typeof value === "object" &&
    value !== null &&
    "nick" in value &&
    typeof value.nick === "string" &&
    "joinedAt" in value &&
    typeof value.joinedAt === "string"
  );
}

function Inicio() {
  const navigate = useNavigate();
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let disposed = false;
    let socket: WebSocket | undefined;
    let reconnectTimer: number | undefined;
    let reconnectAttempt = 0;

    const connect = () => {
      if (disposed) return;

      setStatus(reconnectAttempt === 0 ? "connecting" : "reconnecting");
      socket = new WebSocket(getRoomWebSocketUrl());

      socket.addEventListener("message", (event: MessageEvent<string>) => {
        let message: unknown;
        try {
          message = JSON.parse(event.data);
        } catch {
          setError("O servidor enviou uma resposta inválida.");
          return;
        }

        if (typeof message !== "object" || message === null || !("type" in message)) {
          return;
        }

        if (message.type === "auth:error") {
          setError(
            "Sua sessão não é mais válida. Entre novamente para acessar a sala.",
          );
          socket?.close(4001, "Sessão inválida");
          navigate("/login", { replace: true });
          return;
        }

        if (
          (message.type === "room:joined" || message.type === "room:state") &&
          "players" in message &&
          Array.isArray(message.players) &&
          message.players.every(isRoomPlayer)
        ) {
          setPlayers(message.players);
          setError("");
          setStatus("connected");
          reconnectAttempt = 0;
        }
      });

      socket.addEventListener("error", () => {
        if (!disposed) {
          setError("Conexão com a sala interrompida. Tentando reconectar...");
        }
      });

      socket.addEventListener("close", (event) => {
        if (disposed) return;
        if (event.code === 4001) {
          navigate("/login", { replace: true });
          return;
        }

        setStatus("reconnecting");
        const delay = Math.min(1_000 * 2 ** reconnectAttempt, 15_000);
        reconnectAttempt += 1;
        reconnectTimer = window.setTimeout(connect, delay);
      });
    };

    const authenticateCharacter = async () => {
      try {
        const character = await getCharacterProfile();
        if (disposed) return;
        if (!character.race || !character.characterClass) {
          navigate("/personagem", { replace: true });
          return;
        }
        connect();
      } catch (profileError: unknown) {
        if (disposed) return;
        if (profileError instanceof ApiError && profileError.status === 401) {
          navigate("/login", { replace: true });
          return;
        }
        setError(
          profileError instanceof Error
            ? profileError.message
            : "Não foi possível validar o personagem.",
        );
      }
    };

    void authenticateCharacter();

    return () => {
      disposed = true;
      if (reconnectTimer !== undefined) {
        window.clearTimeout(reconnectTimer);
      }
      socket?.close(1000, "Saindo da sala");
    };
  }, [navigate]);

  const handleLogout = async () => {
    setLoggingOut(true);
    setError("");
    try {
      await logoutUser();
      navigate("/login", { replace: true });
    } catch (logoutError) {
      setError(
        logoutError instanceof Error
          ? logoutError.message
          : "Não foi possível encerrar a sessão. Tente novamente.",
      );
      setLoggingOut(false);
    }
  };

  return (
    <main className={style.ContainerInicio}>
      <header className={style.topBar}>
        <div className={style.brand}>
          <Swords size={28} />
          <span>THE WHORD OF SHADOW</span>
        </div>
        <button
          className={style.logoutButton}
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          <LogOut size={18} />
          {loggingOut ? "SAINDO..." : "SAIR DA PARTIDA"}
        </button>
      </header>

      <section className={style.roomCard} aria-labelledby="room-title">
        <div className={style.cardHeader}>
          <span className={style.roomIcon}>
            <Users size={24} />
          </span>
          <div>
            <h1 id="room-title">SALA DO REINO</h1>
            <p>Jogadores conectados em tempo real</p>
          </div>
        </div>

        <div className={style.connectionStatus} role="status">
          <span
            className={`${style.statusDot} ${
              status === "connected" ? style.statusConnected : ""
            }`}
          />
          {status === "connected"
            ? "Conectado à sala"
            : status === "reconnecting"
              ? "Reconectando..."
              : "Autenticando sessão..."}
        </div>

        {error && (
          <p className={style.error} role="alert">
            {error}
          </p>
        )}

        <div className={style.playerHeading}>
          <h2>AVENTUREIROS NA SALA</h2>
          <span>{players.length}</span>
        </div>

        {players.length > 0 ? (
          <ul className={style.playerList}>
            {players.map((player) => (
              <li className={style.player} key={`${player.nick}-${player.joinedAt}`}>
                <span className={style.playerAvatar}>
                  {player.nick.slice(0, 1).toUpperCase()}
                </span>
                <span>{player.nick}</span>
                <span className={style.playerOnline}>ONLINE</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={style.emptyRoom}>
            {status === "connected"
              ? "A sala está vazia."
              : "A lista aparecerá quando a conexão for autenticada."}
          </p>
        )}
      </section>
    </main>
  );
}

export default Inicio;
