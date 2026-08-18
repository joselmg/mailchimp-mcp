#!/usr/bin/env node

import dotenv from "dotenv";
dotenv.config();

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { createRequire } from "node:module";
import { MailchimpService } from "./services/mailchimp.js";
import { getToolDefinitions, handleToolCall } from "./tools/index.js";

// Report the real package version to the client instead of a hardcoded one.
const SERVER_VERSION: string = (() => {
  try {
    return createRequire(import.meta.url)("../package.json").version;
  } catch {
    return "0.0.0";
  }
})();

// Initialize Mailchimp with API key from environment variable
const MAILCHIMP_API_KEY = process.env.MAILCHIMP_API_KEY;
if (!MAILCHIMP_API_KEY) {
  throw new Error("MAILCHIMP_API_KEY environment variable is required");
}

// Initialize the Mailchimp service
const mailchimpService = new MailchimpService(MAILCHIMP_API_KEY);

const server = new Server(
  {
    name: "mailchimp-mcp-server",
    version: SERVER_VERSION,
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

/**
 * Handler that lists available tools.
 * Exposes all Mailchimp Automations API capabilities as tools.
 */
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: getToolDefinitions(mailchimpService),
  };
});

/**
 * Handler for tool calls.
 * Routes each tool call to the appropriate Mailchimp service method.
 */
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  try {
    return await handleToolCall(
      mailchimpService,
      request.params.name,
      request.params.arguments
    );
  } catch (error: any) {
    const message =
      error instanceof Error
        ? error.message
        : String(error ?? "An unexpected error occurred");
    console.error(`Mailchimp tool error (${request.params.name}):`, message);

    // Return failures as a tool result instead of a JSON-RPC error. Clients
    // render a protocol error as a generic "connection failed" — which hides
    // the reason and looks like the server died — while an isError result keeps
    // the session alive and lets the model relay what Mailchimp actually said.
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: `Tool ${request.params.name} failed: ${message}`,
        },
      ],
    };
  }
});

/**
 * Start the server using stdio transport.
 */
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Mailchimp MCP server running on stdio");
}

main().catch((error) => {
  console.error("Server error:", error);
  process.exit(1);
});
