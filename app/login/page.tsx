"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = await signIn("credentials", {
      username: form.get("username"),
      password: form.get("password"),
      redirect: false
    });

    if (result?.error) setError("Usuário ou senha inválidos.");
    else router.push("/dashboard");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#0e1014] p-4 text-[#f5f7fa]">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-md border border-[#2b3038] bg-[#1a1d23] p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#ff8a00] text-sm font-bold text-[#111318]">
            R
          </div>
          <div>
            <h1 className="text-xl font-semibold">Manutenção Rodar</h1>
            <p className="text-sm text-[#a8b0bd]">Acesso administrativo</p>
          </div>
        </div>

        <label className="block text-sm font-medium" htmlFor="username">
          Usuário
        </label>
        <Input id="username" name="username" type="text" required autoComplete="username" className="mt-1" defaultValue="admin" />

        <label className="mt-4 block text-sm font-medium" htmlFor="password">
          Senha
        </label>
        <Input id="password" name="password" type="password" required autoComplete="current-password" className="mt-1" />

        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
        <Button className="mt-6 w-full">Entrar</Button>
        <p className="mt-4 text-center text-xs text-[#6d7684]">Usuário: admin | Senha: admin</p>
      </form>
    </main>
  );
}
