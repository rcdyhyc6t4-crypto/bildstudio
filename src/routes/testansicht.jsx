import { createFileRoute } from "@tanstack/react-router";
import Sidebar from "@/components/studio/Sidebar";
import Studio from "@/components/studio/Studio";
export const Route = createFileRoute("/testansicht")({ ssr: false, component: () => (
  <div className="min-h-dvh md:grid md:h-dvh md:grid-cols-[230px_minmax(0,1fr)] md:overflow-hidden"><aside className="hidden min-h-0 md:block"><Sidebar /></aside><main className="min-h-0 min-w-0"><Studio toolId="edit" /></main></div>) });
