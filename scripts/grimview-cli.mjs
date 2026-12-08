#!/usr/bin/env node
// Grimview agent CLI — talks to the running Grimview instance via grimdeck-core RPC.

import { liveHealth, rpcLive } from "@grimdeck/kit/agent/client";

const CLIENT = { service: "grimview", appDirName: "Grimview" };

function usage() {
  console.log(`grimview — agent CLI (requires Grimview running)

  grimview status
  grimview open <path>
  grimview next | prev | first | last
  grimview zoom <level | fit | actual>
  grimview rotate [left | right]
  grimview edit-rotate <1 | 2 | 3> [--copy]
  grimview edit-resize <width> <height> [--copy]
  grimview edit-crop <x> <y> <w> <h> [--copy]
`);
}

async function main() {
  const args = process.argv.slice(2);
  const cmd = args[0];
  if (!cmd || cmd === "-h" || cmd === "--help") {
    usage();
    return;
  }
  const health = await liveHealth(CLIENT);
  if (!health) {
    console.error("Grimview is not running.");
    process.exit(1);
  }
  const asCopy = args.includes("--copy");
  let res;
  switch (cmd) {
    case "status":
      res = await rpcLive(CLIENT, "status");
      break;
    case "open":
      res = await rpcLive(CLIENT, "open", { path: args[1] });
      break;
    case "next":
    case "prev":
    case "first":
    case "last":
      res = await rpcLive(CLIENT, "navigate", { to: cmd });
      break;
    case "zoom":
      if (args[1] === "fit" || args[1] === "actual") {
        res = await rpcLive(CLIENT, "zoom", { mode: args[1] });
      } else {
        res = await rpcLive(CLIENT, "zoom", { level: Number(args[1]) });
      }
      break;
    case "rotate":
      res = await rpcLive(CLIENT, "rotate_view", { turns: args[1] === "left" ? -1 : 1 });
      break;
    case "edit-rotate":
      res = await rpcLive(CLIENT, "edit", { op: { kind: "rotate", turns: Number(args[1] || 1) }, asCopy });
      break;
    case "edit-resize":
      res = await rpcLive(CLIENT, "edit", {
        op: { kind: "resize", w: Number(args[1]), h: Number(args[2]) },
        asCopy,
      });
      break;
    case "edit-crop":
      res = await rpcLive(CLIENT, "edit", {
        op: { kind: "crop", x: Number(args[1]), y: Number(args[2]), w: Number(args[3]), h: Number(args[4]) },
        asCopy,
      });
      break;
    default:
      usage();
      process.exit(1);
  }
  console.log(JSON.stringify(res, null, 2));
  if (!res.ok) process.exit(1);
}

main().catch((e) => {
  console.error(String(e));
  process.exit(1);
});
