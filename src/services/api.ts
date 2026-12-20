import type { RegistrationForm } from "../contexts/registrationContext";

const API_URL = (import.meta.env.VITE_API_URL || "https://rpgbackend.vercel.app")
  .replace(/\/+$/, "");

export type RegistrationPayload = Omit<RegistrationForm, "confirmarSenha">;

export async function loginUser(
  usuario: string,
  senha: string,
): Promise<boolean> {
  const response = await postJson("/api/login", { usuario, senha });
  return response === true;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function postJson(path: string, body: unknown): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Erro de conexão com o servidor. Tente novamente.");
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      isRecord(data) && typeof data.error === "string"
        ? data.error
        : "Não foi possível concluir a solicitação.";
    throw new Error(message);
  }

  return data;
}

export async function registerUser(
  registration: RegistrationPayload,
): Promise<void> {
  const response = await postJson("/api/cadastro", registration);
  if (!isRecord(response) || response.ok !== true) {
    throw new Error("O servidor não confirmou o início do cadastro.");
  }
}

export async function verifyRegistrationCode(
  email: string,
  codigo: string,
): Promise<boolean> {
  const response = await postJson("/api/verificarCódigo", { email, codigo });
  return response === true;
}
