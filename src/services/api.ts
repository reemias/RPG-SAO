import type { RegistrationForm } from "../contexts/registrationContext";

const API_URL = (
  import.meta.env.VITE_API_URL || "https://rpg-backend-five.vercel.app"
).replace(/\/+$/, "");

export type RegistrationPayload = Omit<RegistrationForm, "confirmarSenha">;

export interface AuthenticatedUser {
  nick: string;
}

export interface CharacterProfile {
  race: string | null;
  characterClass: string | null;
}

export class ApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function loginUser(
  usuario: string,
  senha: string,
  lembrar: boolean,
): Promise<AuthenticatedUser> {
  const response = await postJson("/api/login", { usuario, senha, lembrar });
  if (
    !isRecord(response) ||
    response.ok !== true ||
    !isRecord(response.user) ||
    typeof response.user.nick !== "string"
  ) {
    throw new Error("O servidor não confirmou o início da sessão.");
  }

  return { nick: response.user.nick };
}

export async function logoutUser(): Promise<void> {
  const response = await postJson("/api/logout", {});
  if (!isRecord(response) || response.ok !== true) {
    throw new Error("O servidor não confirmou o encerramento da sessão.");
  }
}

export function getRoomWebSocketUrl(): string {
  const url = new URL(API_URL);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  url.pathname = "/ws";
  url.search = "";
  return url.toString();
}

export async function getCharacterProfile(): Promise<CharacterProfile> {
  return readCharacterProfile(await requestJson("/api/character"));
}

export async function rollCharacterRace(): Promise<CharacterProfile> {
  const character = readCharacterProfile(
    await postJson("/api/character/race", {}),
  );
  if (!character.race?.trim()) {
    throw new Error("O servidor não confirmou a raça do personagem.");
  }
  return character;
}

export async function rollCharacterClass(): Promise<CharacterProfile> {
  const character = readCharacterProfile(
    await postJson("/api/character/class", {}),
  );
  if (!character.race?.trim() || !character.characterClass?.trim()) {
    throw new Error("O servidor não confirmou a classe do personagem.");
  }
  return character;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readCharacterProfile(response: unknown): CharacterProfile {
  if (
    !isRecord(response) ||
    response.ok !== true ||
    !isRecord(response.character) ||
    (response.character.race !== null &&
      typeof response.character.race !== "string") ||
    (response.character.characterClass !== null &&
      typeof response.character.characterClass !== "string")
  ) {
    throw new Error("O servidor retornou um perfil de personagem inválido.");
  }

  return {
    race: response.character.race,
    characterClass: response.character.characterClass,
  };
}

async function requestJson(path: string, init?: RequestInit): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      credentials: "include",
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
    throw new ApiError(message, response.status);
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
