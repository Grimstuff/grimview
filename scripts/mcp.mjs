#!/usr/bin/env node
// Grimview MCP stdio server — powered by @grimdeck/kit/agent/mcp.

import { liveHealth, rpcLive } from "@grimdeck/kit/agent/client";
import { startMcpStdioServer } from "@grimdeck/kit/agent/mcp";

const CLIENT = { service: "grimview", appDirName: "Grimview" };

const tools = [
  {
    name: "grimview_status",
    description: "Current image path, dimensions, size, rotation, zoom, and folder position in Grimview.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "grimview_open",
    description: "Open an image file in Grimview.",
    inputSchema: {
      type: "object",
      properties: { path: { type: "string" }, fitWindow: { type: "boolean" } },
      required: ["path"],
    },
  },
  {
    name: "grimview_navigate",
    description: "Navigate images in the current folder (next, prev, first, last).",
    inputSchema: {
      type: "object",
      properties: { to: { type: "string", enum: ["next", "prev", "first", "last"] } },
      required: ["to"],
    },
  },
  {
    name: "grimview_zoom",
    description: "Set image zoom level (1 = 100% physical pixels) or mode ('fit' | 'actual').",
    inputSchema: {
      type: "object",
      properties: {
        level: { type: "number" },
        mode: { type: "string", enum: ["fit", "actual"] },
      },
    },
  },
  {
    name: "grimview_rotate_view",
    description: "Rotate the view clockwise (turns=1) or counter-clockwise (turns=-1) without modifying the file.",
    inputSchema: { type: "object", properties: { turns: { type: "number" } } },
  },
  {
    name: "grimview_edit",
    description: "Save a rotate, crop, or resize edit to the current image (moves original to Recycle Bin unless asCopy=true).",
    inputSchema: {
      type: "object",
      properties: {
        op: { type: "object", description: "{ kind: 'rotate', turns } | { kind: 'crop', x, y, w, h } | { kind: 'resize', w, h }" },
        asCopy: { type: "boolean" },
      },
      required: ["op"],
    },
  },
];

const opByTool = {
  grimview_status: "status",
  grimview_open: "open",
  grimview_navigate: "navigate",
  grimview_zoom: "zoom",
  grimview_rotate_view: "rotate_view",
  grimview_edit: "edit",
};

startMcpStdioServer({
  name: "grimview",
  version: "0.1.0",
  tools,
  async callTool(name, args) {
    const op = opByTool[name];
    if (!op) return { ok: false, error: `Unknown tool: ${name}` };
    if (!(await liveHealth(CLIENT))) {
      return { ok: false, error: "Grimview is not running." };
    }
    return rpcLive(CLIENT, op, args);
  },
});
