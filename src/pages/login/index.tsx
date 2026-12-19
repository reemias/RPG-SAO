import { useState, type FormEvent } from "react";
import {
  User,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Shield,
  Swords,
  Settings,
  Volume2,
  VolumeX,
  UserPlus,
} from "lucide-react";
import style from "./login.module.css";
import img1 from "../../img/Design sem nome.gif";
import { Link } from "react-router-dom";
import { useGameAudio } from "../../components/useGameAudio.ts";

function Login() {
  const { isPlaying, error: audioError, toggleMusic } = useGameAudio();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password.trim()) {
      setError("Preencha todos os campos para entrar no reino.");
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      console.log("Login:", { username, password, remember });
    }, 1500);
  };

  return (
    <div className={style.ContainerLogin}>
      {/* Fundo cinematográfico */}
      <div className={style.background}>
        <div className={style.bgImage}></div>
        <div className={style.bgOverlay}></div>
      </div>

      {/* Barra superior */}
      <header className={style.topBar}>
        <div className={style.brand}>
          <Swords size={28} className={style.brandIcon} />
          <div className={style.brandText}>
            <span className={style.brandBig}> The WHORD OF SHADOW</span>
          </div>
        </div>

        <nav className={style.nav}>
          <a href="#" className={style.navItem}>
            GAME
          </a>
          <a href="#" className={style.navItem}>
            SHOP
          </a>
          <a href="#" className={style.navItem}>
            FORUMS
          </a>
        </nav>

        <div className={style.topActions}>
          <button
            className={style.iconBtn}
            type="button"
            aria-label={isPlaying ? "Pausar música de fundo" : "Tocar música de fundo"}
            aria-pressed={isPlaying}
            onClick={toggleMusic}
          >
            {isPlaying ? (
              <Volume2 size={18} />
            ) : (
              <VolumeX size={18} />
            )}
          </button>
          {audioError && (
            <span className={style.audioError} role="alert">
              {audioError}
            </span>
          )}
          <button
            className={style.iconBtn}
            type="button"
            aria-label="Configurações"
          >
            <Settings size={18} />
          </button>
          <div className={style.userBadge}>
            <Shield size={16} />
            <span>Alpha 0.0.12.56</span>
          </div>
        </div>
      </header>

      {/* Conteúdo central: card de login */}
      <main className={style.mainContent}>
        <img src={img1} />
        <div className={style.loginCard}>
          <div className={style.cardHeader}>
            <h1 className={style.title}>ENTRAR</h1>
            <p className={style.subtitle}>Acesse sua conta para jogar</p>
          </div>

          <form onSubmit={handleSubmit} className={style.form}>
            <div className={style.inputGroup}>
              <label htmlFor="username" className={style.label}>
                <User size={14} />
                Usuário
              </label>
              <div className={style.inputWrapper}>
                <User size={18} className={style.inputIcon} />
                <input
                  id="username"
                  type="text"
                  className={style.input}
                  placeholder="Seu nome de aventureiro"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                />
              </div>
            </div>

            <div className={style.inputGroup}>
              <label htmlFor="password" className={style.label}>
                <Lock size={14} />
                Senha
              </label>
              <div className={style.inputWrapper}>
                <Lock size={18} className={style.inputIcon} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className={style.input}
                  placeholder="Sua senha secreta"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className={style.togglePassword}
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className={style.optionsRow}>
              <label className={style.checkbox}>
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span>Lembrar de mim</span>
              </label>
              <a href="#" className={style.link}>
                Esqueci minha senha
              </a>
            </div>

            {error && <p className={style.error}>{error}</p>}

            <button
              type="submit"
              className={style.submitButton}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className={style.spinner}></span>
                  Entrando...
                </>
              ) : (
                <>
                  <LogIn size={18} />
                  ENTRAR
                </>
              )}
            </button>
          </form>

          <div className={style.divider}>
            <span>ou</span>
          </div>

          <Link
            to="/cadastro"
            className={style.registerButton}
          >
            <UserPlus size={18} />
            CRIAR CONTA
          </Link>
        </div>
      </main>
    </div>
  );
}

export default Login;
