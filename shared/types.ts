// User types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// Express session types
declare global {
  namespace Express {
    interface User {
      id: string;
      email: string;
      name: string;
      avatar?: string | null;
    }
  }
}

// API Response types
export interface ApiResponse<T = any> {
  data?: T;
  error?: string;
  message?: string;
}

// Workspace types
export interface Workspace {
  id: string;
  name: string;
  description?: string | null;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

// Page types
export interface Page {
  id: string;
  title: string;
  icon?: string | null;
  workspaceId: string;
  parentId?: string | null;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

// Board types
export interface Board {
  id: string;
  title: string;
  description?: string | null;
  workspaceId: string;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}

// Database types
export interface Database {
  id: string;
  name: string;
  description?: string | null;
  schema?: any;
  workspaceId: string;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}