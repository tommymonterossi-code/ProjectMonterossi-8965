import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and, desc } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";
import { randomUUID } from "crypto";

const FREE_PLAYERS_LIMIT = 10;

export const players = new Hono()
  .use(authMiddleware)
  .use(requireAuth)
  // List players
  .get("/", async (c) => {
    const user = c.get("user")!;
    const { search, position } = c.req.query();
    let list = await db.select().from(schema.players)
      .where(eq(schema.players.scoutId, user.id))
      .orderBy(desc(schema.players.createdAt));
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(p =>
        `${p.firstName} ${p.lastName}`.toLowerCase().includes(s) ||
        (p.currentClub ?? "").toLowerCase().includes(s) ||
        (p.nationality ?? "").toLowerCase().includes(s)
      );
    }
    if (position) list = list.filter(p => p.primaryPosition === position || p.secondaryPosition === position);
    return c.json({ players: list, total: list.length }, 200);
  })
  // Get single player with evaluations
  .get("/:id", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const [player] = await db.select().from(schema.players)
      .where(and(eq(schema.players.id, id), eq(schema.players.scoutId, user.id)));
    if (!player) return c.json({ message: "Player not found" }, 404);
    const evaluations = await db.select().from(schema.playerEvaluations)
      .where(and(eq(schema.playerEvaluations.playerId, id), eq(schema.playerEvaluations.scoutId, user.id)))
      .orderBy(desc(schema.playerEvaluations.createdAt));
    return c.json({ player, evaluations }, 200);
  })
  // Create player — enforce free plan limit
  .post("/", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    // Count existing players
    const existing = await db.select().from(schema.players)
      .where(eq(schema.players.scoutId, user.id));
    // TODO: check Autumn subscription for pro plan
    // For now: enforce free limit
    if (existing.length >= FREE_PLAYERS_LIMIT) {
      return c.json({
        message: "Limite piano Free raggiunto. Passa a Pro per aggiungere giocatori illimitati.",
        limitReached: true,
        limit: FREE_PLAYERS_LIMIT,
      }, 403);
    }
    const id = randomUUID();
    const [player] = await db.insert(schema.players).values({ ...body, id, scoutId: user.id }).returning();
    return c.json({ player }, 201);
  })
  // Update player (full)
  .put("/:id", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const body = await c.req.json();
    const [player] = await db.update(schema.players)
      .set({ ...body, updatedAt: new Date() })
      .where(and(eq(schema.players.id, id), eq(schema.players.scoutId, user.id)))
      .returning();
    if (!player) return c.json({ message: "Not found" }, 404);
    return c.json({ player }, 200);
  })
  // Partial update player
  .patch("/:id", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const body = await c.req.json();
    const [player] = await db.update(schema.players)
      .set({ ...body, updatedAt: new Date() })
      .where(and(eq(schema.players.id, id), eq(schema.players.scoutId, user.id)))
      .returning();
    if (!player) return c.json({ message: "Not found" }, 404);
    return c.json({ player }, 200);
  })
  // Delete player
  .delete("/:id", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const [existing] = await db.select({ id: schema.players.id })
      .from(schema.players)
      .where(and(eq(schema.players.id, id), eq(schema.players.scoutId, user.id)));
    if (!existing) return c.json({ message: "Giocatore non trovato" }, 404);
    await db.delete(schema.playerEvaluations)
      .where(and(eq(schema.playerEvaluations.playerId, id), eq(schema.playerEvaluations.scoutId, user.id)));
    await db.delete(schema.watchlist)
      .where(and(eq(schema.watchlist.playerId, id), eq(schema.watchlist.scoutId, user.id)));
    await db.delete(schema.players)
      .where(and(eq(schema.players.id, id), eq(schema.players.scoutId, user.id)));
    return c.json({ success: true }, 200);
  })
  // Toggle watchlist flag on player
  .post("/:id/watchlist", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const [player] = await db.select().from(schema.players)
      .where(and(eq(schema.players.id, id), eq(schema.players.scoutId, user.id)));
    if (!player) return c.json({ message: "Not found" }, 404);
    const [updated] = await db.update(schema.players)
      .set({ isWatchlisted: !player.isWatchlisted, updatedAt: new Date() })
      .where(eq(schema.players.id, id))
      .returning();
    return c.json({ player: updated }, 200);
  });
