import { FastMCP } from "fastmcp";
import { z } from "zod";
import {
  analyzeFileChanges,
  getPrTemplates,
  suggestTemplate,
} from "./tools/pullRequestAnalyzer.js";

// Initialize the FastMCP server
const server = new FastMCP({
  name: "pr-agent-server",
  version: "1.0.0",
});

// Define a simple resource
server.addTool({
  name: "add",
  description: "Add two numbers",
  parameters: z.object({
    a: z.number(),
    b: z.number(),
  }),
  execute: async (args: any) => {
    return String(args.a + args.b);
  },
});

server.addTool({
  name: "getPrTemplates",
  description: "Get available PR templates",
  parameters: z.object({}),
  execute: async () => {
    return await getPrTemplates();
  },
});

server.addTool({
  name: "suggestTemplate",
  description: "Suggest a PR template based on the changes",
  parameters: z.object({
    changes_summary: z.string(),
    change_type: z.string(),
  }),
  execute: async (args: any) => {
    return await suggestTemplate(args.changes_summary, args.change_type);
  },
});

server.addTool({
  name: "analyzeFileChanges",
  description: "Analyze file changes in the current git repository",
  parameters: z.object({
    base_branch: z.string().optional().default("main"),
    include_diff: z.boolean().optional().default(true),
    max_diff_lines: z.number().optional().default(500),
  }),
  execute: async (args: any) => {
    return await analyzeFileChanges(
      args.base_branch,
      args.include_diff,
      args.max_diff_lines
    );
  },
});

// Start the server
server
  .start({
    transportType: "stdio",
  })
  .then(() => {
    console.log(`FastMCP server running`);
  })
  .catch((error: unknown) => {
    console.error("Failed to start server:", error);
    process.exit(1);
  });

// Handle graceful shutdown
process.on("SIGINT", () => {
  console.log("Shutting down server...");
  server.stop().then(() => {
    console.log("Server stopped");
    process.exit(0);
  });
});
