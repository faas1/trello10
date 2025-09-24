var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/index.ts
import express from "express";
import session from "express-session";
import MemoryStore from "memorystore";
import { createServer } from "http";
import { WebSocketServer } from "ws";
import path from "node:path";
import { fileURLToPath } from "node:url";

// server/routes.ts
import { Router } from "express";

// server/db.ts
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  activities: () => activities,
  activityRelations: () => activityRelations,
  attachmentRelations: () => attachmentRelations,
  attachments: () => attachments,
  blockRelations: () => blockRelations,
  blocks: () => blocks,
  boardListRelations: () => boardListRelations,
  boardLists: () => boardLists,
  boardRelations: () => boardRelations,
  boards: () => boards,
  cardRelations: () => cardRelations,
  cards: () => cards,
  commentRelations: () => commentRelations,
  comments: () => comments,
  databaseEntries: () => databaseEntries,
  databaseEntryRelations: () => databaseEntryRelations,
  databaseRelations: () => databaseRelations,
  databases: () => databases,
  pageRelations: () => pageRelations,
  pages: () => pages,
  userRelations: () => userRelations,
  users: () => users,
  workspaceMemberRelations: () => workspaceMemberRelations,
  workspaceMembers: () => workspaceMembers,
  workspaceRelations: () => workspaceRelations,
  workspaces: () => workspaces
});
import { pgTable, text, uuid, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
var users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").unique().notNull(),
  name: text("name").notNull(),
  avatar: text("avatar"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var workspaces = pgTable("workspaces", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  ownerId: uuid("owner_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var workspaceMembers = pgTable("workspace_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id").references(() => workspaces.id).notNull(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  role: text("role", { enum: ["owner", "admin", "member", "viewer"] }).default("member").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var pages = pgTable("pages", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  icon: text("icon"),
  workspaceId: uuid("workspace_id").references(() => workspaces.id).notNull(),
  parentId: uuid("parent_id").references(() => pages.id),
  createdById: uuid("created_by_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var blocks = pgTable("blocks", {
  id: uuid("id").defaultRandom().primaryKey(),
  type: text("type").notNull(),
  content: jsonb("content"),
  pageId: uuid("page_id").references(() => pages.id).notNull(),
  parentId: uuid("parent_id").references(() => blocks.id),
  position: integer("position").default(0).notNull(),
  createdById: uuid("created_by_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var boards = pgTable("boards", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  workspaceId: uuid("workspace_id").references(() => workspaces.id).notNull(),
  createdById: uuid("created_by_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var boardLists = pgTable("board_lists", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  boardId: uuid("board_id").references(() => boards.id).notNull(),
  position: integer("position").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var cards = pgTable("cards", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  listId: uuid("list_id").references(() => boardLists.id).notNull(),
  assigneeId: uuid("assignee_id").references(() => users.id),
  dueDate: timestamp("due_date"),
  position: integer("position").default(0).notNull(),
  labels: jsonb("labels"),
  createdById: uuid("created_by_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var databases = pgTable("databases", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  schema: jsonb("schema"),
  workspaceId: uuid("workspace_id").references(() => workspaces.id).notNull(),
  createdById: uuid("created_by_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var databaseEntries = pgTable("database_entries", {
  id: uuid("id").defaultRandom().primaryKey(),
  data: jsonb("data"),
  databaseId: uuid("database_id").references(() => databases.id).notNull(),
  createdById: uuid("created_by_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var comments = pgTable("comments", {
  id: uuid("id").defaultRandom().primaryKey(),
  content: text("content").notNull(),
  entityType: text("entity_type").notNull(),
  // 'page', 'card', 'block'
  entityId: uuid("entity_id").notNull(),
  parentId: uuid("parent_id").references(() => comments.id),
  createdById: uuid("created_by_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var attachments = pgTable("attachments", {
  id: uuid("id").defaultRandom().primaryKey(),
  filename: text("filename").notNull(),
  url: text("url").notNull(),
  size: integer("size"),
  mimeType: text("mime_type"),
  entityType: text("entity_type").notNull(),
  entityId: uuid("entity_id").notNull(),
  uploadedById: uuid("uploaded_by_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var activities = pgTable("activities", {
  id: uuid("id").defaultRandom().primaryKey(),
  type: text("type").notNull(),
  description: text("description").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: uuid("entity_id").notNull(),
  workspaceId: uuid("workspace_id").references(() => workspaces.id).notNull(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var workspaceRelations = relations(workspaces, ({ one, many }) => ({
  owner: one(users, {
    fields: [workspaces.ownerId],
    references: [users.id]
  }),
  members: many(workspaceMembers),
  pages: many(pages),
  boards: many(boards),
  databases: many(databases),
  activities: many(activities)
}));
var userRelations = relations(users, ({ many }) => ({
  ownedWorkspaces: many(workspaces),
  workspaceMembers: many(workspaceMembers),
  pages: many(pages),
  blocks: many(blocks),
  boards: many(boards),
  cards: many(cards),
  databases: many(databases),
  databaseEntries: many(databaseEntries),
  comments: many(comments),
  attachments: many(attachments),
  activities: many(activities)
}));
var pageRelations = relations(pages, ({ one, many }) => ({
  workspace: one(workspaces, {
    fields: [pages.workspaceId],
    references: [workspaces.id]
  }),
  parent: one(pages, {
    fields: [pages.parentId],
    references: [pages.id]
  }),
  children: many(pages),
  blocks: many(blocks),
  createdBy: one(users, {
    fields: [pages.createdById],
    references: [users.id]
  })
}));
var blockRelations = relations(blocks, ({ one, many }) => ({
  page: one(pages, {
    fields: [blocks.pageId],
    references: [pages.id]
  }),
  parent: one(blocks, {
    fields: [blocks.parentId],
    references: [blocks.id]
  }),
  children: many(blocks),
  createdBy: one(users, {
    fields: [blocks.createdById],
    references: [users.id]
  })
}));
var boardRelations = relations(boards, ({ one, many }) => ({
  workspace: one(workspaces, {
    fields: [boards.workspaceId],
    references: [workspaces.id]
  }),
  createdBy: one(users, {
    fields: [boards.createdById],
    references: [users.id]
  }),
  lists: many(boardLists)
}));
var boardListRelations = relations(boardLists, ({ one, many }) => ({
  board: one(boards, {
    fields: [boardLists.boardId],
    references: [boards.id]
  }),
  cards: many(cards)
}));
var cardRelations = relations(cards, ({ one }) => ({
  list: one(boardLists, {
    fields: [cards.listId],
    references: [boardLists.id]
  }),
  assignee: one(users, {
    fields: [cards.assigneeId],
    references: [users.id]
  }),
  createdBy: one(users, {
    fields: [cards.createdById],
    references: [users.id]
  })
}));
var databaseRelations = relations(databases, ({ one, many }) => ({
  workspace: one(workspaces, {
    fields: [databases.workspaceId],
    references: [workspaces.id]
  }),
  createdBy: one(users, {
    fields: [databases.createdById],
    references: [users.id]
  }),
  entries: many(databaseEntries)
}));
var databaseEntryRelations = relations(databaseEntries, ({ one }) => ({
  database: one(databases, {
    fields: [databaseEntries.databaseId],
    references: [databases.id]
  }),
  createdBy: one(users, {
    fields: [databaseEntries.createdById],
    references: [users.id]
  })
}));
var commentRelations = relations(comments, ({ one, many }) => ({
  parent: one(comments, {
    fields: [comments.parentId],
    references: [comments.id]
  }),
  replies: many(comments),
  createdBy: one(users, {
    fields: [comments.createdById],
    references: [users.id]
  })
}));
var attachmentRelations = relations(attachments, ({ one }) => ({
  uploadedBy: one(users, {
    fields: [attachments.uploadedById],
    references: [users.id]
  })
}));
var activityRelations = relations(activities, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [activities.workspaceId],
    references: [workspaces.id]
  }),
  user: one(users, {
    fields: [activities.userId],
    references: [users.id]
  })
}));
var workspaceMemberRelations = relations(workspaceMembers, ({ one }) => ({
  workspace: one(workspaces, {
    fields: [workspaceMembers.workspaceId],
    references: [workspaces.id]
  }),
  user: one(users, {
    fields: [workspaceMembers.userId],
    references: [users.id]
  })
}));

// server/db.ts
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}
var sql = neon(process.env.DATABASE_URL);
var db = drizzle(sql, { schema: schema_exports });

// server/routes.ts
import { eq, desc } from "drizzle-orm";
function setupRoutes(app2) {
  const router = Router();
  router.get("/health", (req, res) => {
    res.json({ status: "ok", timestamp: (/* @__PURE__ */ new Date()).toISOString() });
  });
  router.get("/api/user", async (req, res) => {
    try {
      if (process.env.AUTH_DISABLED === "true") {
        res.json({
          id: "dev-user-123",
          email: "dev@example.com",
          name: "Development User",
          avatar: null
        });
        return;
      }
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      res.json(req.user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  router.get("/api/workspaces", async (req, res) => {
    try {
      if (process.env.AUTH_DISABLED === "true") {
        res.json([]);
        return;
      }
      const workspaces2 = await db.select().from(schema_exports.workspaces).orderBy(desc(schema_exports.workspaces.createdAt));
      res.json(workspaces2);
    } catch (error) {
      console.error("Error fetching workspaces:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  router.post("/api/workspaces", async (req, res) => {
    try {
      const { name, description } = req.body;
      if (!name) {
        return res.status(400).json({ error: "Name is required" });
      }
      const userId = process.env.AUTH_DISABLED === "true" ? "dev-user-123" : req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const workspaces2 = await db.insert(schema_exports.workspaces).values({
        name,
        description,
        ownerId: userId
      }).returning();
      const workspace = workspaces2[0];
      res.status(201).json(workspace);
    } catch (error) {
      console.error("Error creating workspace:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  router.get("/api/workspaces/:workspaceId/pages", async (req, res) => {
    try {
      const { workspaceId } = req.params;
      const pagesResult = await db.select().from(schema_exports.pages).where(eq(schema_exports.pages.workspaceId, workspaceId)).orderBy(desc(schema_exports.pages.createdAt));
      const pages2 = Array.isArray(pagesResult) ? pagesResult : [];
      res.json(pages2);
    } catch (error) {
      console.error("Error fetching pages:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  router.post("/api/workspaces/:workspaceId/pages", async (req, res) => {
    try {
      const { workspaceId } = req.params;
      const { title, icon, parentId } = req.body;
      if (!title) {
        return res.status(400).json({ error: "Title is required" });
      }
      const userId = process.env.AUTH_DISABLED === "true" ? "dev-user-123" : req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const result = await db.insert(schema_exports.pages).values({
        title,
        icon,
        workspaceId,
        parentId,
        createdById: userId
      }).returning();
      const page = result[0];
      res.status(201).json(page);
    } catch (error) {
      console.error("Error creating page:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  router.get("/api/workspaces/:workspaceId/boards", async (req, res) => {
    try {
      const { workspaceId } = req.params;
      const boards2 = await db.select().from(schema_exports.boards).where(eq(schema_exports.boards.workspaceId, workspaceId)).orderBy(desc(schema_exports.boards.createdAt));
      res.json(boards2);
    } catch (error) {
      console.error("Error fetching boards:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  router.post("/api/workspaces/:workspaceId/boards", async (req, res) => {
    try {
      const { workspaceId } = req.params;
      const { title, description } = req.body;
      if (!title) {
        return res.status(400).json({ error: "Title is required" });
      }
      const userId = process.env.AUTH_DISABLED === "true" ? "dev-user-123" : req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const [board] = await db.insert(schema_exports.boards).values({
        title,
        description,
        workspaceId,
        createdById: userId
      }).returning();
      res.status(201).json(board);
    } catch (error) {
      console.error("Error creating board:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  router.get("/api/workspaces/:workspaceId/databases", async (req, res) => {
    try {
      const { workspaceId } = req.params;
      const databases2 = await db.select().from(schema_exports.databases).where(eq(schema_exports.databases.workspaceId, workspaceId)).orderBy(desc(schema_exports.databases.createdAt));
      res.json(databases2);
    } catch (error) {
      console.error("Error fetching databases:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  router.post("/api/workspaces/:workspaceId/databases", async (req, res) => {
    try {
      const { workspaceId } = req.params;
      const { name, description, schema: dbSchema } = req.body;
      if (!name) {
        return res.status(400).json({ error: "Name is required" });
      }
      const userId = process.env.AUTH_DISABLED === "true" ? "dev-user-123" : req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const [database] = await db.insert(schema_exports.databases).values({
        name,
        description,
        schema: dbSchema,
        workspaceId,
        createdById: userId
      }).returning();
      res.status(201).json(database);
    } catch (error) {
      console.error("Error creating database:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.use(router);
}

// server/replitAuth.ts
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { eq as eq2 } from "drizzle-orm";
function setupAuth(app2) {
  app2.use(passport.initialize());
  app2.use(passport.session());
  passport.serializeUser((user, done) => {
    done(null, user.id);
  });
  passport.deserializeUser(async (id, done) => {
    try {
      const [user] = await db.select().from(schema_exports.users).where(eq2(schema_exports.users.id, id));
      done(null, user || null);
    } catch (error) {
      done(error, null);
    }
  });
  passport.use(new LocalStrategy(
    {
      usernameField: "email",
      passwordField: "password"
    },
    async (email, password, done) => {
      try {
        const [user] = await db.select().from(schema_exports.users).where(eq2(schema_exports.users.email, email));
        if (!user) {
          return done(null, false, { message: "User not found" });
        }
        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }
  ));
  app2.post("/auth/login", passport.authenticate("local"), (req, res) => {
    res.json({ user: req.user });
  });
  app2.post("/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });
  app2.get("/auth/me", (req, res) => {
    if (req.isAuthenticated()) {
      res.json({ user: req.user });
    } else {
      res.status(401).json({ error: "Not authenticated" });
    }
  });
}

// server/index.ts
var __dirname = path.dirname(fileURLToPath(import.meta.url));
var isProduction = process.env.NODE_ENV === "production";
var port = process.env.PORT || (isProduction ? 5e3 : 3001);
var app = express();
var server = createServer(app);
var sessionSecret = process.env.SESSION_SECRET || "default-dev-secret";
var MemoryStoreFactory = MemoryStore(session);
app.use(session({
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  store: new MemoryStoreFactory({
    checkPeriod: 864e5
    // prune expired entries every 24h
  }),
  cookie: {
    secure: false,
    // Set to true if using HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1e3
    // 24 hours
  }
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
if (process.env.AUTH_DISABLED !== "true") {
  setupAuth(app);
}
setupRoutes(app);
if (isProduction) {
  app.use(express.static(path.join(__dirname, "../dist/public")));
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../dist/public/index.html"));
  });
}
var wss = new WebSocketServer({ server });
wss.on("connection", (ws) => {
  console.log("WebSocket client connected");
  ws.on("message", (message) => {
    try {
      const data = JSON.parse(message.toString());
      console.log("WebSocket message received:", data);
      wss.clients.forEach((client) => {
        if (client !== ws && client.readyState === ws.OPEN) {
          client.send(JSON.stringify(data));
        }
      });
    } catch (error) {
      console.error("WebSocket message error:", error);
    }
  });
  ws.on("close", () => {
    console.log("WebSocket client disconnected");
  });
});
server.listen(Number(port), "0.0.0.0", () => {
  console.log(`\u{1F680} Server running on http://0.0.0.0:${port}`);
  console.log(`\u{1F4E6} Environment: ${process.env.NODE_ENV || "development"}`);
  console.log(`\u{1F512} Auth: ${process.env.AUTH_DISABLED === "true" ? "Disabled" : "Enabled"}`);
});
