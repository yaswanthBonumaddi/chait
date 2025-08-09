// import {
//   GSEventSource,
//   GSCloudEvent,
//   PlainObject,
//   GSStatus,
//   GSActor,
// } from '@godspeedsystems/core';
// import {
//   McpServer,
//   ResourceTemplate,
// } from '@modelcontextprotocol/sdk/server/mcp.js';
// import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
// import { z, ZodRawShape } from 'zod';

// export default class EventSource extends GSEventSource {
//   private server!: McpServer;
//   private transport = new StdioServerTransport();
//   private connected = false;
//   private timeoutTimer: NodeJS.Timeout | null = null;

//   protected async initClient(): Promise<PlainObject> {
//     this.server = new McpServer({
//       name: this.config.name,
//       version: this.config.version,
//     });
//     return this.server;
//   }

//   async subscribeToEvent(
//     eventKey: string,
//     eventConfig: PlainObject,
//     processEvent: (
//       event: GSCloudEvent,
//       eventConfig: PlainObject,
//     ) => Promise<GSStatus>,
//   ): Promise<void> {
//     const server = this.client as McpServer;
//     if (!server) throw new Error('MCP server not initialized');

//     const paramDefs = eventConfig.params || [];
//     const bodyDef = eventConfig.body;
//     const zodShape: ZodRawShape = {};
//     let bodyZod: z.ZodObject<any> | null = null;

//     // Build param schema (query/path/header)
//     for (const def of paramDefs) {
//       if (typeof def !== 'object' || !def.name || !def.schema) continue;
//       const name = def.name;
//       const type = def.schema?.type || 'any';
//       let zodType: z.ZodTypeAny;

//       switch (type) {
//         case 'string':
//           zodType = z.string();
//           break;
//         case 'number':
//           zodType = z.number();
//           break;
//         case 'boolean':
//           zodType = z.boolean();
//           break;
//         case 'object':
//           zodType = z.record(z.any());
//           break;
//         case 'array':
//           zodType = z.array(z.any());
//           break;
//         case 'date':
//           zodType = z.coerce.date();
//           break;
//         default:
//           zodType = z.any();
//       }

//       zodShape[name] = def.required ? zodType : zodType.optional();
//     }

//     // Build body schema (nested under .body)
//     if (bodyDef?.type === 'object' && bodyDef.properties) {
//       const bodyShape: ZodRawShape = {};
//       for (const [key, val] of Object.entries(bodyDef.properties)) {
//         const type = (val as any).type || 'any';
//         let zodType: z.ZodTypeAny;
//         switch (type) {
//           case 'string':
//             zodType = z.string();
//             break;
//           case 'number':
//             zodType = z.number();
//             break;
//           case 'boolean':
//             zodType = z.boolean();
//             break;
//           case 'object':
//             zodType = z.record(z.any());
//             break;
//           case 'array':
//             zodType = z.array(z.any());
//             break;
//           default:
//             zodType = z.any();
//         }
//         bodyShape[key] = bodyDef.required?.includes(key)
//           ? zodType
//           : zodType.optional();
//       }

//       bodyZod = z.object(bodyShape);
//       zodShape['body'] = bodyZod;
//     }

//     const schema = z.object(zodShape);

//     const eventType =
//       eventConfig.type || (eventConfig.uriTemplate ? 'resource' : 'tool');

//     if (eventType === 'tool') {
//       server.tool(
//         eventKey,
//         `Generated tool for ${eventKey}`,
//         schema.shape,
//         async (args: PlainObject) => {
//           const cloudEvent = new GSCloudEvent(
//             `tool.${eventKey}`,
//             eventKey,
//             new Date(),
//             'mcp',
//             '1.0',
//             { body: args },
//             'REST',
//             new GSActor('user'),
//             '',
//           );

//           const res = await processEvent(cloudEvent, eventConfig);

//           return {
//             content: [
//               {
//                 type: 'text',
//                 text: res?.data?.context || res?.message || '',
//               },
//               {
//                 type: 'text',
//                 text: res?.data?.source_files || '',
//               },
//             ],
//           };
//         },
//       );
//     } else if (eventType === 'resource') {
//       server.resource(
//         eventKey,
//         new ResourceTemplate(eventConfig.uriTemplate, { list: undefined }),
//         async (uri: any, pathParams: any) => {
//           const cloudEvent = new GSCloudEvent(
//             `resource.${eventKey}`,
//             eventKey,
//             new Date(),
//             'mcp',
//             '1.0',
//             { body: { uri: uri.href, ...pathParams } },
//             'REST',
//             new GSActor('user'),
//             '',
//           );
//           const res = await processEvent(cloudEvent, eventConfig);
//           return {
//             contents: [
//               {
//                 uri: uri.href,
//                 text: res?.message ?? `Handled resource ${eventKey}`,
//               },
//             ],
//           };
//         },
//       );
//     } else if (eventType === 'prompt') {
//       server.prompt(eventKey, schema.shape, async (args: PlainObject) => {
//         const cloudEvent = new GSCloudEvent(
//           `prompt.${eventKey}`,
//           eventKey,
//           new Date(),
//           'mcp',
//           '1.0',
//           { body: args },
//           'REST',
//           new GSActor('user'),
//           '',
//         );
//         await processEvent(cloudEvent, eventConfig);
//         return {
//           messages: [
//             {
//               role: 'user',
//               content: {
//                 type: 'text',
//                 text: `Prompt for ${eventKey}:\n\n${JSON.stringify(
//                   args,
//                   null,
//                   2,
//                 )}`,
//               },
//             },
//           ],
//         };
//       });
//     }

//     if (!this.connected) {
//       if (this.timeoutTimer) clearTimeout(this.timeoutTimer);
//       this.timeoutTimer = setTimeout(() => this.startServer(), 3000);
//     }
//   }

//   private async startServer() {
//     if (this.connected) return;
//     try {
//       await this.server.connect(this.transport);
//       this.connected = true;
//       console.info('[MCP] Server connected via stdio');
//     } catch (err) {
//       console.error('[MCP] Failed to start server:', err);
//       process.exit(1);
//     }
//   }
// }





import {
  GSEventSource,
  GSCloudEvent,
  PlainObject,
  GSStatus,
  GSActor,
} from "@godspeedsystems/core";
import {
  McpServer,
  ResourceTemplate,
} from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z, ZodRawShape } from "zod";
import express, { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { CallToolResult, isInitializeRequest } from '@modelcontextprotocol/sdk/types.js';
import { InMemoryEventStore } from '@modelcontextprotocol/sdk/examples/shared/inMemoryEventStore.js';
import cors from 'cors';

export default class EventSource extends GSEventSource {
  private server!: McpServer;
  private transport = new StdioServerTransport();
  private connected = false;
  private timeoutTimer: NodeJS.Timeout | null = null;
  private app: express.Express | null = null;
  private transports: { [sessionId: string]: StreamableHTTPServerTransport } = {};

  protected async initClient(): Promise<PlainObject> {
    this.server = new McpServer(
      {
        name: this.config.name,
        version: this.config.version,
      },
      { capabilities: { logging: {} } }
    );
    return this.server;
  }

  async subscribeToEvent(
    eventKey: string,
    eventConfig: PlainObject,
    processEvent: (
      event: GSCloudEvent,
      eventConfig: PlainObject
    ) => Promise<GSStatus>
  ): Promise<void> {
    const server = this.client as McpServer;
    if (!server) throw new Error("MCP server not initialized");
    // Start server if not already started
    console.log("[MCP] Starting server");
    if (!this.connected) {
      await this.startServer();
    }
    
    // Handle server shutdown
    process.on('SIGINT', async () => {
      console.log('Shutting down server...');
      
      // Close all active transports to properly clean up resources
      for (const sessionId in this.transports) {
        try {
          console.log(`Closing transport for session ${sessionId}`);
        await this.transports[sessionId].close();
        delete this.transports[sessionId];
      } catch (error) {
        console.error(`Error closing transport for session ${sessionId}:`, error);
      }
    }
    console.log('Server shutdown complete');
    process.exit(0);
  });

  
  function buildZodSchemaFromEventConfig(eventConfig: PlainObject): z.ZodObject<any> {
    const paramDefs = eventConfig.params || [];
    const bodyDef = eventConfig.body;
    const zodShape: Record<string, z.ZodTypeAny> = {};
  
    // Params
    for (const def of paramDefs) {
      if (typeof def !== "object" || !def.name || !def.schema) continue;
      const name = def.name;
      const type = def.schema?.type || "any";
      let zodType: z.ZodTypeAny;
  
      switch (type) {
        case "string": zodType = z.string(); break;
        case "number": zodType = z.number(); break;
        case "boolean": zodType = z.boolean(); break;
        case "object": zodType = z.record(z.string(), z.unknown()); break;
        case "array": zodType = z.array(z.any()); break;
        case "date": zodType = z.coerce.date(); break;
        case "unknown": zodType = z.unknown(); break;
        default: zodType = z.any(); break;
      }
  
      zodShape[name] = def.required ? zodType : zodType.optional();
    }
  
    // Body
    if (bodyDef?.type === "object" && bodyDef.properties) {
      const bodyShape: Record<string, z.ZodTypeAny> = {};
      for (const [key, val] of Object.entries(bodyDef.properties)) {
        const type = (val as any).type || "any";
        let zodType: z.ZodTypeAny;
        switch (type) {
          case "string": zodType = z.string(); break;
          case "number": zodType = z.number(); break;
          case "boolean": zodType = z.boolean(); break;
          case "object": zodType = z.record(z.string(), z.unknown()); break;
          case "array": zodType = z.array(z.unknown()); break;
          case "date": zodType = z.coerce.date(); break;
          case "unknown": zodType = z.unknown(); break;
          default: zodType = z.any();
        }
        bodyShape[key] = bodyDef.required?.includes(key) ? zodType : zodType.optional();
      }
      zodShape["body"] = z.object(bodyShape);
    }
  
    return z.object(zodShape);
  }
  
  const schema = buildZodSchemaFromEventConfig(eventConfig);
    const eventType =
    eventConfig.type || (eventConfig.uriTemplate ? "resource" : "tool");
    if (eventType === "tool") {
      server.tool(
        eventKey,
        `Generated tool for ${eventKey}`,
        schema.shape,
        async (args:any): Promise<CallToolResult> => {
          console.log("Tool arguments:", args);          
          const cloudEvent = new GSCloudEvent(
            `tool.${eventKey}`,
            eventKey,
            new Date(),
            "mcp",
            "1.0",
            { body: args },
            "REST",
            new GSActor("user"),
            ""
          );
    
          const res = await processEvent(cloudEvent, eventConfig);
    // console.log("resxxxxx",res)
    //       return {
    //         content: [
    //           {
    //             type: "text",
    //             text: res?.data || res?.message || "No response data",
    //           },
    //         ],
    //       };

    let responseText = "";
    if (res?.data?.context) {
      responseText = res.data.context;
      if (res.data.source_files) {
        responseText += "\n\nSource files:\n" + res.data.source_files;
      }
    } else {
      responseText = res?.message || "No response data";
    }

    return {
      content: [
        {
          type: "text",
          text: responseText,
        },
      ],
    };
        }
      );
    }
    //  else if (eventType === "resource") {
    //   server.resource(
    //     eventKey,
    //     new ResourceTemplate(eventConfig.uriTemplate, { list: undefined }),
    //     async (uri: any, pathParams: any) => {
    //       const cloudEvent = new GSCloudEvent(
    //         `resource.${eventKey}`,
    //         eventKey,
    //         new Date(),
    //         "mcp",
    //         "1.0",
    //         { body: { uri: uri.href, ...pathParams } },
    //         "REST",
    //         new GSActor("user"),
    //         ""
    //       );
    //       const res = await processEvent(cloudEvent, eventConfig);
    //       return {
    //         contents: [
    //           {
    //             uri: uri.href,
    //             text: res?.message ?? `Handled resource ${eventKey}`,
    //           },
    //         ],
    //       };
    //     }
    //   );
    // } else if (eventType === "prompt") {
    //   server.prompt(eventKey, schema.shape, async (args: PlainObject) => {
    //     const cloudEvent = new GSCloudEvent(
    //       `prompt.${eventKey}`,
    //       eventKey,
    //       new Date(),
    //       "mcp",
    //       "1.0",
    //       { body: args },
    //       "REST",
    //       new GSActor("user"),
    //       ""
    //     );
    //     await processEvent(cloudEvent, eventConfig);
    //     return {
    //       messages: [
    //         {
    //           role: "user",
    //           content: {
    //             type: "text",
    //             text: `Prompt for ${eventKey}:\n\n${JSON.stringify(
    //               args,
    //               null,
    //               2
    //             )}`,
    //           },
    //         },
    //       ],
    //     };
    //   });
    // }

    if (!this.connected) {
      if (this.timeoutTimer) clearTimeout(this.timeoutTimer);
      this.timeoutTimer = setTimeout(() => this.startServer(), 3000);
    }
  }

  private async startServer() {
    if (this.connected) return;
    
    try {
      // Initialize Express server if not already done
      if (!this.app) {
        this.app = express();
        this.app.use(express.json());
        this.app.use(cors({ origin: "*", exposedHeaders: ["Mcp-Session-Id"] }));

        // Register routes
        this.app.post('/mcp', this.mcpPostHandler.bind(this));
        this.app.get('/mcp', this.mcpGetHandler.bind(this));
        this.app.delete('/mcp', this.mcpDeleteHandler.bind(this));

        const MCP_PORT = this.config.port ? parseInt(this.config.port, 10) : 3000;
        this.app.listen(MCP_PORT, () => {
          console.log(`MCP HTTP Server running on port ${MCP_PORT}`);
        });
      }

    } catch (err) {
      console.error("[MCP] Failed to start server:", err);
      process.exit(1);
    }
  }

  private mcpPostHandler = async (req: Request, res: Response) => {
    const sessionId = req.headers['mcp-session-id'] as string | undefined;
    if (sessionId) {
      console.log(`Received MCP request for session: ${sessionId}`);
    } else {
      console.log('Request body:', req.body);
    }

    try {
      let transport: StreamableHTTPServerTransport;
      if (sessionId && this.transports[sessionId]) {
        // Reuse existing transport
        transport = this.transports[sessionId];
      } else if (!sessionId && isInitializeRequest(req.body)) {
        // New initialization request
        const eventStore = new InMemoryEventStore();
        transport = new StreamableHTTPServerTransport({
          sessionIdGenerator: () => randomUUID(),
          eventStore,
          onsessioninitialized: (sessionId) => {
            console.log(`Session initialized with ID: ${sessionId}`);
            this.transports[sessionId] = transport;
          }
        });

        transport.onclose = () => {
          const sid = transport.sessionId;
          if (sid && this.transports[sid]) {
            console.log(`Transport closed for session ${sid}, removing from transports map`);
            delete this.transports[sid];
          }
        };

        // Connect the transport to the MCP server
        await this.server.connect(transport);
        await transport.handleRequest(req, res, req.body);
        return;
      } else {
        res.status(400).json({
          jsonrpc: '2.0',
          error: {
            code: -32000,
            message: 'Bad Request: No valid session ID provided',
          },
          id: null,
        });
        return;
      }

      await transport.handleRequest(req, res, req.body);
    } catch (error) {
      console.error('Error handling MCP request:', error);
      if (!res.headersSent) {
        res.status(500).json({
          jsonrpc: '2.0',
          error: {
            code: -32603,
            message: 'Internal server error',
          },
          id: null,
        });
      }
    }
  };

  private mcpGetHandler = async (req: Request, res: Response) => {
    const sessionId = req.headers['mcp-session-id'] as string | undefined;
    if (!sessionId || !this.transports[sessionId]) {
      res.status(400).send('Invalid or missing session ID');
      return;
    }

    const lastEventId = req.headers['last-event-id'] as string | undefined;
    if (lastEventId) {
      console.log(`Client reconnecting with Last-Event-ID: ${lastEventId}`);
    } else {
      console.log(`Establishing new SSE stream for session ${sessionId}`);
    }

    const transport = this.transports[sessionId];
    await transport.handleRequest(req, res);
  };

  private mcpDeleteHandler = async (req: Request, res: Response) => {
    const sessionId = req.headers['mcp-session-id'] as string | undefined;
    if (!sessionId || !this.transports[sessionId]) {
      res.status(400).send('Invalid or missing session ID');
      return;
    }

    console.log(`Received session termination request for session ${sessionId}`);

    try {
      const transport = this.transports[sessionId];
      await transport.handleRequest(req, res);
    } catch (error) {
      console.error('Error handling session termination:', error);
      if (!res.headersSent) {
        res.status(500).send('Error processing session termination');
      }
    }
  };
}

const SourceType = "ES";
const Type = "mcp"; // this is the loader file of the plugin, So the final loader file will be `types/${Type.js}`
const CONFIG_FILE_NAME = "mcp"; // in case of event source, this also works as event identifier, and in case of datasource works as datasource name
const DEFAULT_CONFIG = {};

export { EventSource, SourceType, Type, CONFIG_FILE_NAME, DEFAULT_CONFIG };
