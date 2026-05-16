import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";
import { randomUUID } from "crypto";

export const scouts = new Hono()
  .use(authMiddleware)
  .use(requireAuth)
  // Get my profile
  .get("/me", async (c) => {
    const user = c.get("user")!;
    let [profile] = await db.select().from(schema.scoutProfiles).where(eq(schema.scoutProfiles.userId, user.id));
    if (!profile) {
      // Auto-create profile on first access
      const id = randomUUID();
      [profile] = await db.insert(schema.scoutProfiles).values({ id, userId: user.id }).returning();
    }
    return c.json({ profile, user }, 200);
  })
  // Update my profile
  .put("/me", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    let [profile] = await db.select().from(schema.scoutProfiles).where(eq(schema.scoutProfiles.userId, user.id));
    if (!profile) {
      const id = randomUUID();
      [profile] = await db.insert(schema.scoutProfiles).values({ id, userId: user.id, ...body }).returning();
    } else {
      [profile] = await db.update(schema.scoutProfiles)
        .set({ ...body, updatedAt: new Date() })
        .where(eq(schema.scoutProfiles.userId, user.id))
        .returning();
    }
    return c.json({ profile }, 200);
  })
  // Dashboard stats
  .get("/stats", async (c) => {
    const user = c.get("user")!;
    const playersList = await db.select().from(schema.players).where(eq(schema.players.scoutId, user.id));
    const matchList = await db.select().from(schema.matchReports).where(eq(schema.matchReports.scoutId, user.id));
    const evalList = await db.select().from(schema.playerEvaluations).where(eq(schema.playerEvaluations.scoutId, user.id));
    const watchlistItems = await db.select().from(schema.watchlist).where(eq(schema.watchlist.scoutId, user.id));
    return c.json({
      stats: {
        totalPlayers: playersList.length,
        totalMatches: matchList.length,
        totalEvaluations: evalList.length,
        watchlistCount: watchlistItems.length,
        recentPlayers: playersList.slice(0, 5),
        recentMatches: matchList.slice(0, 5),
      }
    }, 200);
  });
