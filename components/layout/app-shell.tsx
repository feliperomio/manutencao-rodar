import { LogOut } from "lucide-react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { Sidebar } from "@/components/layout/sidebar";

export async function AppShell({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const companyName = session.user.companyName ?? "Manutencao Rodar";

  return (
    <div className="min-h-screen bg-[#111318] text-[#f5f7fa]">
      <Sidebar companyName={companyName} userEmail={session.user.email} />
      <main className="lg:pl-64">
        <header className="sticky top-0 z-10 flex min-h-16 items-center justify-between gap-3 border-b border-[#2b3038] bg-[#111318]/95 px-4 py-3 backdrop-blur lg:px-8">
          <div className="min-w-0">
            <p className="text-sm text-[#a8b0bd]">Ambiente de manutencao</p>
            <p className="truncate font-medium">{companyName}</p>
          </div>
          <a href="/api/auth/signout" className="inline-flex shrink-0 items-center gap-2 rounded-md px-2 py-2 text-sm text-[#a8b0bd] hover:bg-white/10 hover:text-white">
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sair</span>
          </a>
        </header>
        <div className="px-4 py-5 pb-24 sm:px-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
