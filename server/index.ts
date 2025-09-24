import express from "express";
import session from "express-session";
import MemoryStore from "memorystore";
import { createServer } from "http";
import { WebSocketServer } from "ws";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { setupVite } from "./vite.js";
import { setupRoutes } from "./routes.js";
import { setupAuth } from "./replitAuth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === "production";
const port = process.env.PORT || (isProduction ? 5000 : 3001);

// Create Express app
const app = express();
const server = createServer(app);

// Session configuration
const sessionSecret = process.env.SESSION_SECRET || "default-dev-secret";
const MemoryStoreFactory = MemoryStore(session);

app.use(session({
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  store: new MemoryStoreFactory({
    checkPeriod: 86400000 // prune expired entries every 24h
  }),
  cookie: {
    secure: false, // Set to true if using HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Parse JSON bodies
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Setup authentication
if (process.env.AUTH_DISABLED !== "true") {
  setupAuth(app);
}

// Setup API routes
setupRoutes(app);

// Setup static file serving for production
if (isProduction) {
  // Serve static files in production
  app.use(express.static(path.join(__dirname, "../dist/public")));
  
  // Catch-all handler for SPA routing
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../dist/public/index.html"));
  });
}

// Setup WebSocket server
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  console.log('WebSocket client connected');
  
  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message.toString());
      console.log('WebSocket message received:', data);
      
      // Broadcast to all connected clients (simple implementation)
      wss.clients.forEach((client) => {
        if (client !== ws && client.readyState === ws.OPEN) {
          client.send(JSON.stringify(data));
        }
      });
    } catch (error) {
      console.error('WebSocket message error:', error);
    }
  });
  
  ws.on('close', () => {
    console.log('WebSocket client disconnected');
  });
});

// Start server
server.listen(Number(port), "0.0.0.0", () => {
  console.log(`🚀 Server running on http://0.0.0.0:${port}`);
  console.log(`📦 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔒 Auth: ${process.env.AUTH_DISABLED === "true" ? 'Disabled' : 'Enabled'}`);
});