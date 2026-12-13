"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/admin/login/actions";
import { LoginForm } from "@/components/admin/LoginForm";

const INITIAL_STATE: LoginState = { error: null };

export function LoginFormClient() {
  const [state, formAction, pending] = useActionState(login, INITIAL_STATE);

  return (
    <LoginForm
      action={formAction}
      error={state.error}
      pending={pending}
      defaultEmail={state.email}
    />
  );
}
