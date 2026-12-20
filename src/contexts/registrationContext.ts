import { createContext } from "react";

export interface RegistrationForm {
  nome: string;
  email: string;
  nick: string;
  telefone: string;
  senha: string;
  confirmarSenha: string;
}

export interface RegistrationContextValue {
  form: RegistrationForm;
  verificationPending: boolean;
  updateForm: (field: keyof RegistrationForm, value: string) => void;
  setVerificationPending: (pending: boolean) => void;
  clearRegistration: () => void;
}

export const emptyForm: RegistrationForm = {
  nome: "",
  email: "",
  nick: "",
  telefone: "",
  senha: "",
  confirmarSenha: "",
};

export const RegistrationContext =
  createContext<RegistrationContextValue | null>(null);
