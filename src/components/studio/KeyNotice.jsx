import { useQuery } from "@tanstack/react-query";
import { KeyRound } from "lucide-react";
import { getStatus } from "@/lib/server-fns";

export default function KeyNotice() {
  const { data } = useQuery({ queryKey: ["status"], queryFn: () => getStatus() });
  if (!data || data.hasKey) return null;
  return (
    <div className="mb-4 flex gap-3 rounded-xl border border-primary/30 bg-secondary p-4 text-sm leading-relaxed">
      <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
      <p><strong>Fast fertig: Der API-Schlüssel fehlt noch.</strong><br />In Base44 bei dieser App: Dashboard → Secrets → Add Secret. Name: <code className="select-all break-all font-mono">OPENROUTER_API_KEY</code></p>
    </div>
  );
}
