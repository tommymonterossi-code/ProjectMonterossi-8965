import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and, desc } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";
import { randomUUID } from "crypto";

const FREE_MATCHES_LIMIT = 5;

export const matches = new Hono()
  .use(authMiddleware)
  .use(requireAuth)
  .get("/", async (c) => {
    const user = c.get("user")!;
    const list = await db.select().from(schema.matchReports)
      .where(eq(schema.matchReports.scoutId, user.id))
      .orderBy(desc(schema.matchReports.createdAt));
    return c.json({ matches: list, total: list.length }, 200);
  })
  .get("/:id", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const [match] = await db.select().from(schema.matchReports)
      .where(and(eq(schema.matchReports.id, id), eq(schema.matchReports.scoutId, user.id)));
    if (!match) return c.json({ message: "Not found" }, 404);
    const matchPlayersList = await db.select().from(schema.matchPlayers)
      .where(eq(schema.matchPlayers.matchId, id));
    return c.json({ match, matchPlayers: matchPlayersList }, 200);
  })
  .post("/", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    // Count existing matches — enforce free limit
    const existing = await db.select().from(schema.matchReports)
      .where(eq(schema.matchReports.scoutId, user.id));
    if (existing.length >= FREE_MATCHES_LIMIT) {
      return c.json({
        message: "Limite piano Free raggiunto. Passa a Pro per aggiungere partite illimitate.",
        limitReached: true,
        limit: FREE_MATCHES_LIMIT,
      }, 403);
    }
    const id = randomUUID();
    const [match] = await db.insert(schema.matchReports).values({ ...body, id, scoutId: user.id }).returning();
    return c.json({ match }, 201);
  })
  .put("/:id", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const body = await c.req.json();
    const [match] = await db.update(schema.matchReports)
      .set({ ...body, updatedAt: new Date() })
      .where(and(eq(schema.matchReports.id, id), eq(schema.matchReports.scoutId, user.id)))
      .returning();
    if (!match) return c.json({ message: "Not found" }, 404);
    return c.json({ match }, 200);
  })
  .delete("/:id", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const [existing] = await db.select({ id: schema.matchReports.id })
      .from(schema.matchReports)
      .where(and(eq(schema.matchReports.id, id), eq(schema.matchReports.scoutId, user.id)));
    if (!existing) return c.json({ message: "Partita non trovata" }, 404);
    await db.delete(schema.matchPlayers).where(eq(schema.matchPlayers.matchId, id));
    await db.delete(schema.matchReports)
      .where(and(eq(schema.matchReports.id, id), eq(schema.matchReports.scoutId, user.id)));
    return c.json({ success: true }, 200);
  })
  .post("/:id/players", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const body = await c.req.json();
    const mpId = randomUUID();
    const [mp] = await db.insert(schema.matchPlayers)
      .values({ ...body, id: mpId, matchId: id, scoutId: user.id })
      .returning();
    return c.json({ matchPlayer: mp }, 201);
  })
  .delete("/:id/players/:mpId", async (c) => {
    const { mpId } = c.req.param();
    await db.delete(schema.matchPlayers).where(eq(schema.matchPlayers.id, mpId));
    return c.json({ success: true }, 200);
  });
