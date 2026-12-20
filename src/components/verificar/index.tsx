import { useState, type FormEvent } from "react";
import { ArrowLeft, MailCheck, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useRegistration } from "../../contexts/useRegistration";
import { verifyRegistrationCode } from "../../services/api.ts";
import style from "./verificar.module.css";

function VerificarCodigo() {
  const navigate = useNavigate();
  const { form, setVerificationPending, clearRegistration } = useRegistration();
  const [codigo, setCodigo] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!/^\d{6}$/.test(codigo)) {
      setError("Informe o código de 6 dígitos enviado ao seu e-mail.");
      return;
    }

    setLoading(true);
    try {
      const verified = await verifyRegistrationCode(
        form.email.trim().toLowerCase(),
        codigo,
      );
      if (!verified) {
        setError("Não foi possível confirmar o código. Tente novamente.");
        return;
      }

      clearRegistration();
      navigate("/login", { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível verificar o código. Tente novamente.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={style.ContainerVerificarCodigoDeSegurança}>
      <div className={style.icon}>
        <MailCheck size={30} />
      </div>
      <h1 className={style.title}>VERIFIQUE SEU E-MAIL</h1>
      <p className={style.description}>
        Enviamos um código de confirmação para
        <strong>{form.email}</strong>
      </p>

      <form className={style.form} onSubmit={handleSubmit}>
        <label className={style.label} htmlFor="codigo-verificacao">
          Código de verificação
        </label>
        <input
          id="codigo-verificacao"
          className={style.codeInput}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          value={codigo}
          onChange={(event) => {
            setCodigo(event.target.value.replace(/\D/g, "").slice(0, 6));
          }}
          placeholder="000000"
          aria-describedby={error ? "verification-error" : undefined}
          required
        />
        {error && (
          <p className={style.error} id="verification-error" role="alert">
            {error}
          </p>
        )}
        <button className={style.submitButton} type="submit" disabled={loading}>
          <ShieldCheck size={18} />
          {loading ? "VERIFICANDO..." : "CONFIRMAR CÓDIGO"}
        </button>
      </form>

      <button
        className={style.backButton}
        type="button"
        onClick={() => {
          setVerificationPending(false);
          setError("");
        }}
      >
        <ArrowLeft size={16} />
        Voltar ao cadastro
      </button>
    </section>
  );
}

export default VerificarCodigo;
