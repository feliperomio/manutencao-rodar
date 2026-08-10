import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { rateLimit } from "@/lib/rate-limit";

const ADMIN_USER = {
  id: "admin",
  name: "Administrador",
  email: "admin",
  companyId: "maintenance-company",
  companyName: "Manutencao Rodar",
  role: "OWNER"
};

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Usuario e senha",
      credentials: {
        username: { label: "Usuario", type: "text" },
        password: { label: "Senha", type: "password" }
      },
      async authorize(credentials) {
        const username = credentials?.username?.toLowerCase().trim();
        const password = credentials?.password?.trim();
        if (!username || !password) return null;
        if (username === "admin" && password === "admin") {
          return { id: ADMIN_USER.id, name: ADMIN_USER.name, email: ADMIN_USER.email };
        }

        const limited = rateLimit({ key: `auth-login:${username}`, limit: 10, windowMs: 15 * 60_000 });
        if (!limited.ok) return null;
        return null;
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      token.companyId = ADMIN_USER.companyId;
      token.role = ADMIN_USER.role;
      token.companyName = ADMIN_USER.companyName;
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.companyId = token.companyId as string | undefined;
        session.user.role = token.role as string | undefined;
        session.user.companyName = token.companyName as string | undefined;
      }
      return session;
    }
  }
};
