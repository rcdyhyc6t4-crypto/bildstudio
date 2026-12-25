import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { SCENE_GROUPS } from "@/lib/sceneCatalog";

// Scene list grouped by section; locked scenes stay visible and explain themselves.
export default function ScenePicker({ scenes, value, onChange, disabled = {}, hiddenCount = 0, onSourceHint }) {
  return (
    <div>
      <p className="mb-1.5 text-[13px] text-muted-foreground">Szene</p>
      <div className="max-h-64 space-y-2.5 overflow-y-auto rounded-lg border p-2.5">
        {SCENE_GROUPS.map((group) => {
          const items = scenes.filter((scene) => scene.group === group.id);
          if (!items.length) return null;
          return (
            <div key={group.id}>
              <p className="mb-1 text-[11px] uppercase tracking-wide text-muted-foreground">{group.label}</p>
              <div className="flex flex-wrap gap-1.5">
                {items.map((scene) => {
                  const reason = disabled[scene.id];
                  const active = value === scene.id;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      aria-disabled={reason ? "true" : undefined}
                      tabIndex={reason ? -1 : 0}
                      onClick={() => (reason ? toast(reason) : onChange(scene.id))}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-[12px] transition",
                        reason && "cursor-not-allowed opacity-40",
                        active && !reason && "border-primary bg-primary text-primary-foreground",
                        !active && !reason && "hover:border-primary",
                      )}
                    >
                      {scene.label_de}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
        {!scenes.length && <p className="text-[13px] text-muted-foreground">Szenen werden geladen …</p>}
      </div>
      {/* Block 1: was aus dieser Quelle gar nicht aufnehmbar ist. */}
      {hiddenCount > 0 && (
        <button type="button" onClick={onSourceHint} className="mt-1.5 text-left text-[12px] text-muted-foreground underline-offset-2 hover:underline">
          {hiddenCount} Szenen aus dieser Quelle nicht aufnehmbar. Quelle wechseln.
        </button>
      )}
    </div>
  );
}