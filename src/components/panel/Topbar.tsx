import { logoutAction } from "@/lib/actions/auth";
import { secondaryButtonClass } from "@/lib/ui";
import { MobileNav } from "./MobileNav";

export function Topbar({
  companyName,
  userName,
}: {
  companyName: string;
  userName: string;
}) {
  return (
    <header className="flex items-center justify-between border-b border-border bg-card px-4 py-3 sm:px-6">
      <div className="flex items-center gap-3">
        <MobileNav />
        <div>
          <p className="text-sm font-semibold leading-tight">{companyName}</p>
          <p className="text-xs text-muted leading-tight">{userName}</p>
        </div>
      </div>
      <form action={logoutAction}>
        <button type="submit" className={secondaryButtonClass}>
          Çıkış Yap
        </button>
      </form>
    </header>
  );
}
