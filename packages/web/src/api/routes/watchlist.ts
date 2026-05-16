import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and, desc } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";
import { randomUUID } from "crypto";

export const watchlistRoute = new Hono()
  .use(authMiddleware)
  .use(requireAuth)
  .get("/", async (c) => {
    const user = c.get("user")!;
    const items = await db.select().from(schema.watchlist)
      .where(eq(schema.watchlist.scoutId, user.id))
      .orderBy(desc(schema.watchlist.addedAt));
    const result = await Promise.all(items.map(async (item) => {
      const [player] = await db.select().from(schema.players).where(eq(schema.players.id, item.playerId));
      return { ...item, player };
    }));
    return c.json({ watchlist: result }, 200);
  })
  .post("/", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    // Avoid duplicates
    const existing = await db.select().from(schema.watchlist)
      .where(and(eq(schema.watchlist.scoutId, user.id), eq(schema.watchlist.playerId, body.playerId)));
    if (existing.length > 0) {
      return c.json({ item: existing[0] }, 200);
    }
    const id = randomUUID();
    const [item] = await db.insert(schema.watchlist).values({ ...body, id, scoutId: user.id }).returning();
    await db.update(schema.players).set({ isWatchlisted: true }).where(eq(schema.players.id, body.playerId));
    return c.json({ item }, 201);
  })
  .patch("/:id", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const body = await c.req.json();
    const [item] = await db.update(schema.watchlist)
      .set({ priority: body.priority, notes: body.notes })
      .where(and(eq(schema.watchlist.id, id), eq(schema.watchlist.scoutId, user.id)))
      .returning();
    if (!item) return c.json({ message: "Not found" }, 404);
    return c.json({ item }, 200);
  })
  .delete("/:id", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const [item] = await db.select().from(schema.watchlist)
      .where(and(eq(schema.watchlist.id, id), eq(schema.watchlist.scoutId, user.id)));
    if (item) await db.update(schema.players).set({ isWatchlisted: false }).where(eq(schema.players.id, item.playerId));
    await db.delete(schema.watchlist).where(and(eq(schema.watchlist.id, id), eq(schema.watchlist.scoutId, user.id)));
    return c.json({ success: true }, 200);
  });
