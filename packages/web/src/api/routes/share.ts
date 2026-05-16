import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and } from "drizzle-orm";
import { randomUUID } from "crypto";
import { authMiddleware, requireAuth } from "../middleware/auth";

// ─── PUBLIC: get report by shareToken (no auth) ───────────────────────────────
export const sharePublic = new Hono()
  .get("/:token", async (c) => {
    const { token } = c.req.param();
    const [row] = await db
      .select({
        report: schema.scoutingReports,
        player: {
          id: schema.players.id,
          firstName: schema.players.firstName,
          lastName: schema.players.lastName,
          primaryPosition: schema.players.primaryPosition,
          secondaryPosition: schema.players.secondaryPosition,
          currentClub: schema.players.currentClub,
          league: schema.players.league,
          dateOfBirth: schema.players.dateOfBirth,
          foot: schema.players.foot,
          photoUrl: schema.players.photoUrl,
          nationality: schema.players.nationality,
          height: schema.players.height,
          weight: schema.players.weight,
        },
      })
      .from(schema.scoutingReports)
      .leftJoin(schema.players, eq(schema.scoutingReports.playerId, schema.players.id))
      .where(
        and(
          eq(schema.scoutingReports.shareToken, token),
          eq(schema.scoutingReports.shareEnabled, true)
        )
      );
    if (!row) return c.json({ message: "Report non trovato o link non attivo" }, 404);
    return c.json({ report: row.report, player: row.player }, 200);
  });

// ─── PROTECTED: enable/disable share, get/regenerate token ────────────────────
export const shareProtected = new Hono()
  .use(authMiddleware)
  .use(requireAuth)

  // Enable sharing → genera token se non esiste
  .post("/:id/enable", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();

    const [existing] = await db
      .select()
      .from(schema.scoutingReports)
      .where(and(eq(schema.scoutingReports.id, id), eq(schema.scoutingReports.scoutId, user.id)));
    if (!existing) return c.json({ message: "Not found" }, 404);

    const token = existing.shareToken || randomUUID().replace(/-/g, "");
    const [report] = await db
      .update(schema.scoutingReports)
      .set({ shareToken: token, shareEnabled: true, updatedAt: new Date() })
      .where(eq(schema.scoutingReports.id, id))
      .returning();

    return c.json({ shareToken: report.shareToken, shareEnabled: true }, 200);
  })

  // Disable sharing
  .post("/:id/disable", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    await db
      .update(schema.scoutingReports)
      .set({ shareEnabled: false, updatedAt: new Date() })
      .where(and(eq(schema.scoutingReports.id, id), eq(schema.scoutingReports.scoutId, user.id)));
    return c.json({ shareEnabled: false }, 200);
  })

  // Regenerate token
  .post("/:id/regenerate", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const newToken = randomUUID().replace(/-/g, "");
    const [report] = await db
      .update(schema.scoutingReports)
      .set({ shareToken: newToken, shareEnabled: true, updatedAt: new Date() })
      .where(and(eq(schema.scoutingReports.id, id), eq(schema.scoutingReports.scoutId, user.id)))
      .returning();
    if (!report) return c.json({ message: "Not found" }, 404);
    return c.json({ shareToken: report.shareToken, shareEnabled: true }, 200);
  });

// ─── PUBLIC: get player by shareToken (no auth) ───────────────────────────────
export const playerSharePublic = new Hono()
  .get("/:token", async (c) => {
    const { token } = c.req.param();
    const [player] = await db
      .select()
      .from(schema.players)
      .where(
        and(
          eq(schema.players.shareToken, token),
          eq(schema.players.shareEnabled, true)
        )
      );
    if (!player) return c.json({ message: "Scheda non trovata o link non attivo" }, 404);
    return c.json({ player }, 200);
  });

// ─── PROTECTED: enable/disable share for player ───────────────────────────────
export const playerShareProtected = new Hono()
  .use(authMiddleware)
  .use(requireAuth)

  .post("/:id/enable", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const [existing] = await db
      .select()
      .from(schema.players)
      .where(and(eq(schema.players.id, id), eq(schema.players.scoutId, user.id)));
    if (!existing) return c.json({ message: "Not found" }, 404);
    const token = existing.shareToken || randomUUID().replace(/-/g, "");
    const [player] = await db
      .update(schema.players)
      .set({ shareToken: token, shareEnabled: true })
      .where(eq(schema.players.id, id))
      .returning();
    return c.json({ shareToken: player.shareToken, shareEnabled: true }, 200);
  })

  .post("/:id/disable", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    await db
      .update(schema.players)
      .set({ shareEnabled: false })
      .where(and(eq(schema.players.id, id), eq(schema.players.scoutId, user.id)));
    return c.json({ shareEnabled: false }, 200);
  });
