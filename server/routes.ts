import { Router, type Express } from "express";
import { db, schema } from "./db.js";
import { eq, desc } from "drizzle-orm";
import type { User } from "../shared/types.js";

export function setupRoutes(app: Express) {
  const router = Router();

  // Health check
  router.get("/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // User routes
  router.get("/api/user", async (req, res) => {
    try {
      if (process.env.AUTH_DISABLED === "true") {
        // Return a default user for development
        res.json({
          id: "dev-user-123",
          email: "dev@example.com",
          name: "Development User",
          avatar: null
        });
        return;
      }

      // Check authentication
      if (!req.user) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      res.json(req.user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Workspace routes
  router.get("/api/workspaces", async (req, res) => {
    try {
      // For development, return mock data to avoid database issues
      if (process.env.AUTH_DISABLED === "true") {
        res.json([]);
        return;
      }
      
      const workspaces = await db.select().from(schema.workspaces).orderBy(desc(schema.workspaces.createdAt));
      res.json(workspaces);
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

      const userId = process.env.AUTH_DISABLED === "true" ? "dev-user-123" : (req.user as User)?.id;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const workspaces = await db.insert(schema.workspaces).values({
        name,
        description,
        ownerId: userId,
      }).returning();
      const workspace = workspaces[0];

      res.status(201).json(workspace);
    } catch (error) {
      console.error("Error creating workspace:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Page routes
  router.get("/api/workspaces/:workspaceId/pages", async (req, res) => {
    try {
      const { workspaceId } = req.params;
      const pagesResult = await db.select()
        .from(schema.pages)
        .where(eq(schema.pages.workspaceId, workspaceId))
        .orderBy(desc(schema.pages.createdAt));
      const pages = Array.isArray(pagesResult) ? pagesResult : [];
      
      res.json(pages);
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

      const userId = process.env.AUTH_DISABLED === "true" ? "dev-user-123" : (req.user as User)?.id;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const result = await db.insert(schema.pages).values({
        title,
        icon,
        workspaceId,
        parentId,
        createdById: userId,
      }).returning();
      const page = Array.isArray(result) ? result[0] : result;

      res.status(201).json(page);
    } catch (error) {
      console.error("Error creating page:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Board routes  
  router.get("/api/workspaces/:workspaceId/boards", async (req, res) => {
    try {
      const { workspaceId } = req.params;
      const boards = await db.select()
        .from(schema.boards)
        .where(eq(schema.boards.workspaceId, workspaceId))
        .orderBy(desc(schema.boards.createdAt));
      
      res.json(boards);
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

      const userId = process.env.AUTH_DISABLED === "true" ? "dev-user-123" : (req.user as User)?.id;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const [board] = await db.insert(schema.boards).values({
        title,
        description,
        workspaceId,
        createdById: userId,
      }).returning();

      res.status(201).json(board);
    } catch (error) {
      console.error("Error creating board:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Database routes
  router.get("/api/workspaces/:workspaceId/databases", async (req, res) => {
    try {
      const { workspaceId } = req.params;
      const databases = await db.select()
        .from(schema.databases)
        .where(eq(schema.databases.workspaceId, workspaceId))
        .orderBy(desc(schema.databases.createdAt));
      
      res.json(databases);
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

      const userId = process.env.AUTH_DISABLED === "true" ? "dev-user-123" : (req.user as User)?.id;
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const [database] = await db.insert(schema.databases).values({
        name,
        description,
        schema: dbSchema,
        workspaceId,
        createdById: userId,
      }).returning();

      res.status(201).json(database);
    } catch (error) {
      console.error("Error creating database:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Mount the router
  app.use(router);
}