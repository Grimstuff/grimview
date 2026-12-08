import type { RefObject } from "react";
import { attachAgentBridge } from "@grimdeck/kit/agent/bridge";
import type { EditOp } from "../lib/images";

export type GrimviewAgentOp =
  | "status"
  | "open"
  | "navigate"
  | "zoom"
  | "rotate_view"
  | "edit";

export interface GrimviewAgentHandlers {
  status: () => Record<string, unknown>;
  open: (path: string, fitWindow: boolean) => Promise<void>;
  navigate: (to: "next" | "prev" | "first" | "last") => void;
  zoom: (opts: { level?: number; mode?: "fit" | "actual" }) => void;
  rotateView: (dir: 1 | -1) => void;
  edit: (op: EditOp, asCopy: boolean) => Promise<void>;
}

export function startAgentBridge(ref: RefObject<GrimviewAgentHandlers>): void {
  attachAgentBridge<GrimviewAgentOp>(async (op, args) => {
    const h = ref.current;
    switch (op) {
      case "status":
        return { ok: true, data: h.status() };

      case "open": {
        const path = typeof args.path === "string" ? args.path.trim() : "";
        if (!path) return { ok: false, error: "Missing path" };
        await h.open(path, args.fitWindow !== false);
        return { ok: true, data: h.status() };
      }

      case "navigate": {
        const to = args.to;
        if (to !== "next" && to !== "prev" && to !== "first" && to !== "last") {
          return { ok: false, error: "Expected 'to' to be next | prev | first | last" };
        }
        h.navigate(to);
        return { ok: true, data: h.status() };
      }

      case "zoom": {
        const level = typeof args.level === "number" && Number.isFinite(args.level) ? args.level : undefined;
        const mode = args.mode === "fit" || args.mode === "actual" ? args.mode : undefined;
        if (level === undefined && mode === undefined) {
          return { ok: false, error: "Specify 'level' (number) or 'mode' ('fit' | 'actual')" };
        }
        h.zoom({ level, mode });
        return { ok: true, data: h.status() };
      }

      case "rotate_view": {
        const dir = args.turns === -1 || args.turns === 3 ? -1 : 1;
        h.rotateView(dir);
        return { ok: true, data: h.status() };
      }

      case "edit": {
        const editOp = args.op as EditOp | undefined;
        if (!editOp || typeof editOp !== "object" || !("kind" in editOp)) {
          return { ok: false, error: "Missing valid 'op' ({ kind: 'rotate' | 'crop' | 'resize', ... })" };
        }
        await h.edit(editOp, Boolean(args.asCopy));
        return { ok: true, data: h.status() };
      }

      default:
        return { ok: false, error: `Unknown op: ${String(op)}` };
    }
  });
}
