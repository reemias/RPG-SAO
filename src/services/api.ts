import type { RegistrationForm } from "../contexts/registrationContext";

const API_URL = (
  import.meta.env.VITE_API_URL || "https://rpg-backend-five.vercel.app"
).replace(/\/+$/, "");

export type RegistrationPayload = Omit<RegistrationForm, "confirmarSenha">;

export interface LoginUser {
  nick: string;
}

export async function loginUser(
  usuario: string,
  senha: string,
): Promise<LoginUser> {
  const response = await postJson("/api/login", { usuario, senha });
  if (
    !isRecord(response) ||
    response.ok !== true ||
    !isRecord(response.user) ||
    typeof response.user.nick !== "string"
  ) {
    throw new Error("O servidor não confirmou o login.");
  }

  return { nick: response.user.nick };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function requestJson(path: string, init?: RequestInit): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      credentials: "omit",
    });
  } catch {
    throw new Error(
      "Falha de rede ou CORS. Verifique VITE_API_URL e se a origem do frontend está autorizada no backend.",
    );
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

async function postJson(path: string, body: unknown): Promise<unknown> {
  return requestJson(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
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
  const response = await postJson("/api/verificar-codigo", { email, codigo });
  return response === true;
}
