import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  User,
  Mail,
  AtSign,
  Phone,
  Lock,
  Eye,
  EyeOff,
  UserPlus,
  Shield,
  Swords,
  ArrowLeft,
} from "lucide-react";
import style from "./cadastro.module.css";
import { useGameAudio } from "../../components/useGameAudio.ts";
import AudioControls from "../../components/AudioControls.tsx";
import VerificarCodigo from "../../components/verificar";
import {
  type RegistrationForm,
} from "../../contexts/registrationContext";
import { useRegistration } from "../../contexts/useRegistration";
import { registerUser } from "../../services/api.ts";

function Cadastro() {
  const { playButton, setMusicTrack } = useGameAudio();
  const {
    form,
    verificationPending,
    updateForm,
    setVerificationPending,
    clearRegistration,
  } = useRegistration();

  useEffect(() => {
    setMusicTrack("cadastro");
  }, [setMusicTrack]);

  const [showSenha, setShowSenha] = useState(false);
  const [showConfirmar, setShowConfirmar] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (field: keyof RegistrationForm, value: string) => {
    updateForm(field, value);
  };

  const validate = (): string | null => {
    const { nome, email, nick, telefone, senha, confirmarSenha } = form;

    if (!nome.trim()) return "Informe seu nome.";
    if (nome.trim().length > 80) return "O nome deve ter até 80 caracteres.";
    if (!email.trim()) return "Informe seu e-mail.";
    if (!/^\S+@\S+\.\S+$/.test(email)) return "E-mail inválido.";
    if (!nick.trim()) return "Escolha um nick.";
    if (nick.trim().length < 3) return "O nick deve ter ao menos 3 caracteres.";
    if (nick.trim().length > 24) return "O nick deve ter até 24 caracteres.";
    if (!telefone.trim()) return "Informe seu telefone.";
    const phoneDigits = telefone.replace(/\D/g, "");
    if (phoneDigits.length < 8 || phoneDigits.length > 15) {
      return "Telefone inválido.";
    }
    if (!senha) return "Informe uma senha.";
    if (senha.length < 6) return "A senha deve ter ao menos 6 caracteres.";
    if (senha.length > 128) return "A senha deve ter até 128 caracteres.";
    if (senha !== confirmarSenha) return "As senhas não coincidem.";

    return null;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    playButton();
    setError("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      await registerUser({
        nome: form.nome.trim(),
        email: form.email.trim().toLowerCase(),
        nick: form.nick.trim(),
        telefone: form.telefone.trim(),
        senha: form.senha,
      });
      setVerificationPending(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erro de conexão com o servidor. Tente novamente.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={style.ContainerCadastro}>
      {/* Fundo */}
      <div className={style.background}>
        <div className={style.bgImage}></div>
        <div className={style.bgOverlay}></div>
      </div>

      {/* TopBar */}
      <header className={style.topBar}>
        <div className={style.brand}>
          <Swords size={28} className={style.brandIcon} />
          <span className={style.brandBig}>The WHORD OF SHADOW</span>
        </div>

        <div className={style.headerActions}>
          <AudioControls />
          <Link
            to="/login"
            className={style.backLink}
            onClick={() => {
              playButton();
              clearRegistration();
            }}
          >
            <ArrowLeft size={16} />
            Voltar ao login
          </Link>
        </div>
      </header>

      {/* Card de cadastro */}
      <main className={style.mainContent}>
        <div className={style.cadastroCard}>
          {verificationPending ? (
            <VerificarCodigo />
          ) : (
            <>
          <div className={style.cardHeader}>
            <div className={style.emblem}>
              <UserPlus size={26} />
            </div>
            <div className={style.headerText}>
              <h1 className={style.title}>CRIAR CONTA</h1>
              <p className={style.subtitle}>Forje sua lenda no reino</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className={style.form} noValidate>
            {/* Coluna 1: Nome + Nick */}
            <div className={style.col}>
              <div className={style.inputGroup}>
                <label htmlFor="nome" className={style.label}>
                  <User size={14} />
                  Nome
                </label>
                <div className={style.inputWrapper}>
                  <User size={18} className={style.inputIcon} />
                  <input
                    id="nome"
                    type="text"
                    className={style.input}
                    placeholder="Seu nome completo"
                    maxLength={80}
                    value={form.nome}
                    onChange={(e) => handleChange("nome", e.target.value)}
                    autoComplete="name"
                  />
                </div>
              </div>

              <div className={style.inputGroup}>
                <label htmlFor="nick" className={style.label}>
                  <AtSign size={14} />
                  Nick
                </label>
                <div className={style.inputWrapper}>
                  <AtSign size={18} className={style.inputIcon} />
                  <input
                    id="nick"
                    type="text"
                    className={style.input}
                    placeholder="Seu nome de aventureiro"
                    maxLength={24}
                    value={form.nick}
                    onChange={(e) => handleChange("nick", e.target.value)}
                    autoComplete="nickname"
                  />
                </div>
              </div>

              <div className={style.inputGroup}>
                <label htmlFor="telefone" className={style.label}>
                  <Phone size={14} />
                  Telefone
                </label>
                <div className={style.inputWrapper}>
                  <Phone size={18} className={style.inputIcon} />
                  <input
                    id="telefone"
                    type="tel"
                    className={style.input}
                    placeholder="(00) 00000-0000"
                    maxLength={40}
                    value={form.telefone}
                    onChange={(e) => handleChange("telefone", e.target.value)}
                    autoComplete="tel"
                  />
                </div>
              </div>
            </div>

            {/* Coluna 2: Email + Senha + Confirmar */}
            <div className={style.col}>
              <div className={style.inputGroup}>
                <label htmlFor="email" className={style.label}>
                  <Mail size={14} />
                  E-mail
                </label>
                <div className={style.inputWrapper}>
                  <Mail size={18} className={style.inputIcon} />
                  <input
                    id="email"
                    type="email"
                    className={style.input}
                    placeholder="voce@reino.com"
                    maxLength={254}
                    value={form.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className={style.inputGroup}>
                <label htmlFor="senha" className={style.label}>
                  <Lock size={14} />
                  Senha
                </label>
                <div className={style.inputWrapper}>
                  <Lock size={18} className={style.inputIcon} />
                  <input
                    id="senha"
                    type={showSenha ? "text" : "password"}
                    className={style.input}
                    placeholder="Mínimo 6 caracteres"
                    maxLength={128}
                    value={form.senha}
                    onChange={(e) => handleChange("senha", e.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className={style.togglePassword}
                    onClick={() => {
                      playButton();
                      setShowSenha((v) => !v);
                    }}
                    aria-label={showSenha ? "Ocultar senha" : "Mostrar senha"}
                  >
                    {showSenha ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className={style.inputGroup}>
                <label htmlFor="confirmarSenha" className={style.label}>
                  <Lock size={14} />
                  Confirmar senha
                </label>
                <div className={style.inputWrapper}>
                  <Lock size={18} className={style.inputIcon} />
                  <input
                    id="confirmarSenha"
                    type={showConfirmar ? "text" : "password"}
                    className={style.input}
                    placeholder="Repita sua senha"
                    maxLength={128}
                    value={form.confirmarSenha}
                    onChange={(e) =>
                      handleChange("confirmarSenha", e.target.value)
                    }
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className={style.togglePassword}
                    onClick={() => {
                      playButton();
                      setShowConfirmar((v) => !v);
                    }}
                    aria-label={
                      showConfirmar ? "Ocultar senha" : "Mostrar senha"
                    }
                  >
                    {showConfirmar ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            {/* Erro + botão ocupam a linha inteira */}
            <div className={style.fullRow}>
              {error && <p className={style.error}>{error}</p>}

              <button
                type="submit"
                className={style.submitButton}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className={style.spinner}></span>
                    Criando conta...
                  </>
                ) : (
                  <>
                    <UserPlus size={18} />
                    CRIAR CONTA
                  </>
                )}
              </button>

              <p className={style.loginText}>
                Já tem uma conta?{" "}
                <Link
                  to="/login"
                  className={style.linkStrong}
                  onClick={() => {
                    playButton();
                    clearRegistration();
                  }}
                >
                  Entrar no reino
                </Link>
              </p>

              <div className={style.footer}>
                <Shield size={14} />
                <span>Seus dados são enviados com segurança</span>
              </div>
            </div>
          </form>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default Cadastro;
