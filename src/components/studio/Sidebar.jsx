import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Aperture, Bookmark, Clapperboard, Images, LogOut, Wallet } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { getStatus } from "@/lib/server-fns";
import { formatUsd, TOOLS } from "@/lib/tools";

const ITEM = "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-[15px] text-sidebar-foreground hover:bg-sidebar-accent md:min-h-9 md:text-sm";
const ACTIVE = { className: "bg-sidebar-accent font-semibold text-sidebar-primary" };

export default function Sidebar({ onNavigate }) {
  const { logout } = useAuth();
  const { data: status } = useQuery({ queryKey: ["status"], queryFn: () => getStatus() });
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-sidebar px-4 pb-4">
      <div className="mb-3 flex h-16 shrink-0 items-center justify-center gap-2 border-b border-sidebar-border text-xl font-bold text-sidebar-primary">
        <Aperture className="h-6 w-6" /> Bildstudio
      </div>
      <nav className="space-y-0.5">
        {Object.values(TOOLS).map(({ path, title, icon: Icon }) => (
          <Link key={path} to={path} onClick={onNavigate} activeOptions={{ exact: true, includeSearch: false }} activeProps={ACTIVE} className={ITEM}>
            <Icon className="h-[18px] w-[18px]" /> {title}
          </Link>
        ))}
        <div className="!my-3 border-t border-sidebar-border" />
        <Link to="/szene" onClick={onNavigate} activeProps={ACTIVE} className={ITEM}>
          <Clapperboard className="h-[18px] w-[18px]" /> Szenen-Generator
        </Link>
        <Link to="/bilder" onClick={onNavigate} activeProps={ACTIVE} className={ITEM}>
          <Images className="h-[18px] w-[18px]" /> Bildbibliothek
        </Link>
        <Link to="/prompts" onClick={onNavigate} activeProps={ACTIVE} className={ITEM}>
          <Bookmark className="h-[18px] w-[18px]" /> Prompt-Bibliothek
        </Link>
      </nav>
      <div className="mt-auto space-y-0.5 pt-6">
        <p className="px-3 pb-2 text-xs text-sidebar-foreground/70">Diesen Monat: {status?.monthCost != null ? formatUsd(status.monthCost) : "…"}</p>
        <a href="https://openrouter.ai/settings/credits" target="_blank" rel="noreferrer" className={ITEM}>
          <Wallet className="h-[18px] w-[18px]" /> Guthaben OpenRouter
        </a>
        <a href="https://venice.ai/settings/api" target="_blank" rel="noreferrer" className={ITEM}>
          <Wallet className="h-[18px] w-[18px]" /> Guthaben Venice.ai
        </a>
        <button type="button" onClick={() => logout()} className={ITEM}>
          <LogOut className="h-[18px] w-[18px]" /> Abmelden
        </button>
      </div>
    </div>
  );
}