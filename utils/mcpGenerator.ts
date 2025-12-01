import { Table } from '../types';

export const generateMCPCode = (tables: Table[]): string => {
  const tableDescriptions = tables.map(t => 
    `// Table: ${t.name}\n// Description: ${t.description || 'No description'}\n// Columns: ${t.columns.map(c => `${c.name} (${c.type})`).join(', ')}`
  ).join('\n');

  return `#!/usr/bin/env node
/**
 * Generated MySQL MCP Server
 * 
 * Dependencies:
 * npm install @modelcontextprotocol/sdk mysql2 dotenv
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ErrorCode,
  McpuError,
} from "@modelcontextprotocol/sdk/types.js";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

// Configuration
const DB_CONFIG = {
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "password",
  database: process.env.DB_NAME || "my_database",
};

/**
 * Known Schema Structure for Context
${tableDescriptions}
 */

class MySQLServer {
  private server: Server;
  private pool: mysql.Pool | null = null;

  constructor() {
    this.server = new Server(
      {
        name: "mysql-mcp-server",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
    
    // Error handling
    this.server.onerror = (error) => console.error("[MCP Error]", error);
    process.on("SIGINT", async () => {
      await this.server.close();
      if (this.pool) await this.pool.end();
      process.exit(0);
    });
  }

  private async getPool(): Promise<mysql.Pool> {
    if (!this.pool) {
      this.pool = mysql.createPool(DB_CONFIG);
    }
    return this.pool;
  }

  private setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: "query_database",
            description: "Execute a READ-ONLY SQL query against the MySQL database. Use this to retrieve data.",
            inputSchema: {
              type: "object",
              properties: {
                query: {
                  type: "string",
                  description: "The SQL SELECT statement to execute",
                },
              },
              required: ["query"],
            },
          },
          {
            name: "describe_tables",
            description: "List all tables and their schema information.",
            inputSchema: {
              type: "object",
              properties: {},
            },
          },
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const pool = await this.getPool();

      if (request.params.name === "query_database") {
        const query = String(request.params.arguments?.query);
        
        // Basic security check for read-only
        if (!query.trim().toLowerCase().startsWith("select")) {
           throw new McpuError(
            ErrorCode.InvalidParams,
            "Only SELECT queries are allowed for safety."
          );
        }

        try {
          const [rows] = await pool.execute(query);
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(rows, null, 2),
              },
            ],
          };
        } catch (error: any) {
          throw new McpuError(
            ErrorCode.InternalError,
            \`Database error: \${error.message}\`
          );
        }
      }

      if (request.params.name === "describe_tables") {
         try {
          const [rows] = await pool.query("SELECT table_name, column_name, data_type, column_key FROM information_schema.columns WHERE table_schema = ?", [DB_CONFIG.database]);
          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(rows, null, 2),
              },
            ],
          };
        } catch (error: any) {
          throw new McpuError(
            ErrorCode.InternalError,
            \`Database error: \${error.message}\`
          );
        }
      }

      throw new McpuError(
        ErrorCode.MethodNotFound,
        \`Unknown tool: \${request.params.name}\`
      );
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error("MySQL MCP Server running on stdio");
  }
}

const server = new MySQLServer();
server.run().catch(console.error);
`;
};
