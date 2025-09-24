import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import type { Express } from "express";
import { db, schema } from "./db.js";
import { eq } from "drizzle-orm";

export function setupAuth(app: Express) {
  // Initialize Passport
  app.use(passport.initialize());
  app.use(passport.session());

  // Serialize user for session
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  // Deserialize user from session
  passport.deserializeUser(async (id: string, done) => {
    try {
      const [user] = await db.select().from(schema.users).where(eq(schema.users.id, id));
      done(null, user || null);
    } catch (error) {
      done(error, null);
    }
  });

  // Local strategy for username/password
  passport.use(new LocalStrategy(
    {
      usernameField: 'email',
      passwordField: 'password'
    },
    async (email, password, done) => {
      try {
        // Find user by email
        const [user] = await db.select().from(schema.users).where(eq(schema.users.email, email));
        
        if (!user) {
          return done(null, false, { message: 'User not found' });
        }

        // In a real app, you would verify the password hash here
        // For now, we'll accept any password for development
        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }
  ));

  // Authentication routes
  app.post('/auth/login', passport.authenticate('local'), (req, res) => {
    res.json({ user: req.user });
  });

  app.post('/auth/logout', (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ error: 'Logout failed' });
      }
      res.json({ message: 'Logged out successfully' });
    });
  });

  app.get('/auth/me', (req, res) => {
    if (req.isAuthenticated()) {
      res.json({ user: req.user });
    } else {
      res.status(401).json({ error: 'Not authenticated' });
    }
  });
}