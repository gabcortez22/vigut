import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  // El middleware ya exige sesion de Clerk; esto cubre el caso de un usuario
  // autenticado en Clerk que aun no fue dado de alta (o roles) en la tabla local.
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar user={user} />
      <div className="flex flex-1 flex-col">
        <Header user={user} />
        <main className="flex-1 bg-background p-6">{children}</main>
      </div>
    </div>
  );
}
