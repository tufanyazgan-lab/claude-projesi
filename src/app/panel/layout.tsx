import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/panel/Sidebar";
import { Topbar } from "@/components/panel/Topbar";

export default async function PanelLayout({
  children,
}: LayoutProps<"/panel">) {
  const session = await requireSession();
  const company = await prisma.company.findUnique({
    where: { id: session.companyId },
    select: { name: true },
  });

  return (
    <div className="flex min-h-screen flex-1">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Topbar
          companyName={company?.name ?? "İşletmem"}
          userName={session.name}
        />
        <main className="flex-1 bg-background px-4 py-6 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}
