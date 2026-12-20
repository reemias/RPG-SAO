import { useMemo, useState, type ReactNode } from "react";
import {
  emptyForm,
  RegistrationContext,
  type RegistrationForm,
} from "./registrationContext";

export function RegistrationProvider({ children }: { children: ReactNode }) {
  const [form, setForm] = useState<RegistrationForm>(emptyForm);
  const [verificationPending, setVerificationPending] = useState(false);

  const value = useMemo(
    () => ({
      form,
      verificationPending,
      updateForm: (field: keyof RegistrationForm, value: string) => {
        setForm((current) => ({ ...current, [field]: value }));
      },
      setVerificationPending,
      clearRegistration: () => {
        setForm(emptyForm);
        setVerificationPending(false);
      },
    }),
    [form, verificationPending],
  );

  return (
    <RegistrationContext.Provider value={value}>
      {children}
    </RegistrationContext.Provider>
  );
}
