import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and, desc, like, or } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";
import { randomUUID } from "crypto";

const avg = (fields: string[], body: Record<string, any>) => {
  const vals = fields.map((f) => body[f]).filter((v) => v != null && v > 0);
  return vals.length ? vals.reduce((a: number, b: number) => a + b, 0) / vals.length : null;
};

export const scoutingReports = new Hono()
  .use(authMiddleware)
  .use(requireAuth)

  // ── LIST (with filters) ─────────────────────────────────────────────────
  .get("/", async (c) => {
    const user = c.get("user")!;
    const { playerId, recommendation, trattativaStato } = c.req.query();
    let query = db
      .select({
        report: schema.scoutingReports,
        player: {
          id: schema.players.id,
          firstName: schema.players.firstName,
          lastName: schema.players.lastName,
          primaryPosition: schema.players.primaryPosition,
          currentClub: schema.players.currentClub,
          dateOfBirth: schema.players.dateOfBirth,
          photoUrl: schema.players.photoUrl,
        },
      })
      .from(schema.scoutingReports)
      .leftJoin(schema.players, eq(schema.scoutingReports.playerId, schema.players.id))
      .where(eq(schema.scoutingReports.scoutId, user.id))
      .orderBy(desc(schema.scoutingReports.createdAt));

    const list = await query;

    // JS-side filter (SQLite doesn't support easy chaining here)
    let filtered = list;
    if (playerId) filtered = filtered.filter((r) => r.report.playerId === playerId);
    if (recommendation) filtered = filtered.filter((r) => r.report.recommendation === recommendation);
    if (trattativaStato) filtered = filtered.filter((r) => r.report.trattativaStato === trattativaStato);

    return c.json({ reports: filtered }, 200);
  })

  // ── CREATE ──────────────────────────────────────────────────────────────
  .post("/", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();

    // Plan limit — free: max 20 reports
    const profile = await db
      .select()
      .from(schema.scoutProfiles)
      .where(eq(schema.scoutProfiles.userId, user.id))
      .then((r) => r[0]);
    if (!profile || profile.plan === "free") {
      const count = await db
        .select()
        .from(schema.scoutingReports)
        .where(eq(schema.scoutingReports.scoutId, user.id))
        .then((r) => r.length);
      if (count >= 20) {
        return c.json({ message: "Piano gratuito: massimo 20 report. Passa a Pro." }, 403);
      }
    }

    const techFields = ["techPrimoControllo", "techPassaggioCorto", "techPassaggioLungo", "techDribbling", "techTiro", "techCross", "techColpoTesta", "techPiedeDébole", "techGuidaPalla", "techDifesaPalla", "techContrasto", "techUnoControUno"];
    const physFields = ["physVelocita", "physAccelerazione", "physForza", "physResistenza", "physSalto", "physAgilita", "physCoordinazione", "physRapidita", "physProgressione", "physRecupero"];
    const mentFields = ["mentPersonalita", "mentLeadership", "mentCoraggio", "mentConcentrazione", "mentGestionePressione", "mentDeterminazione"];
    const gkFields = ["gkPresa", "gkUsciteBasse", "gkUsciteAlte", "gkRinvii", "gkRiflessi", "gkComunicazione", "gkPiedi"];
    // Tact score = media delle fasi di gioco
    const tactFasiFields = [
      "fasePossCostruzioneBasso", "fasePossProgressione", "fasePossAmpiezza", "fasePossProfonditaCorsa", "fasePossLastPass", "fasePossFinalizzazione",
      "faseNonPossPressingAlto", "faseNonPossDuelliDif", "faseNonPossCopertura", "faseNonPossAggressivita", "faseNonPossOrdineFase", "faseNonPossRiconquista",
      "transPosVelocitaReazione", "transPosScattoProfonditaTrans", "transPosDecisione",
      "transNegPressingImm", "transNegRientro", "transNegOrg",
    ];

    const data: any = {
      ...body,
      id: randomUUID(),
      scoutId: user.id,
      techScore: avg(techFields, body),
      tactScore: avg(tactFasiFields, body),
      physScore: avg(physFields, body),
      mentScore: avg(mentFields, body),
      gkScore: avg(gkFields, body),
      infortuni: typeof body.infortuni === "string" ? body.infortuni : JSON.stringify(body.infortuni ?? []),
      mediaUploads: typeof body.mediaUploads === "string" ? body.mediaUploads : JSON.stringify(body.mediaUploads ?? []),
      mediaLinks: typeof body.mediaLinks === "string" ? body.mediaLinks : JSON.stringify(body.mediaLinks ?? []),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const [report] = await db.insert(schema.scoutingReports).values(data).returning();

    // Sync overall rating to player
    if (body.globalRating) {
      await db
        .update(schema.players)
        .set({ overallRating: body.globalRating, updatedAt: new Date() })
        .where(and(eq(schema.players.id, body.playerId), eq(schema.players.scoutId, user.id)));
    }

    return c.json({ report }, 201);
  })

  // ── GET SINGLE ──────────────────────────────────────────────────────────
  .get("/:id", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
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
          dateOfBirth: schema.players.dateOfBirth,
          foot: schema.players.foot,
          photoUrl: schema.players.photoUrl,
          nationality: schema.players.nationality,
        },
      })
      .from(schema.scoutingReports)
      .leftJoin(schema.players, eq(schema.scoutingReports.playerId, schema.players.id))
      .where(and(eq(schema.scoutingReports.id, id), eq(schema.scoutingReports.scoutId, user.id)));
    if (!row) return c.json({ message: "Not found" }, 404);
    return c.json({ report: row.report, player: row.player }, 200);
  })

  // ── UPDATE ──────────────────────────────────────────────────────────────
  .patch("/:id", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const body = await c.req.json();

    const techFields = ["techPrimoControllo", "techPassaggioCorto", "techPassaggioLungo", "techDribbling", "techTiro", "techCross", "techColpoTesta", "techPiedeDébole"];
    const physFields = ["physVelocita", "physAccelerazione", "physForza", "physResistenza", "physSalto", "physAgilita", "physCoordinazione"];
    const mentFields = ["mentPersonalita", "mentLeadership", "mentCoraggio", "mentConcentrazione", "mentGestionePressione", "mentDeterminazione"];
    const gkFields = ["gkPresa", "gkUsciteBasse", "gkUsciteAlte", "gkRinvii", "gkRiflessi", "gkComunicazione", "gkPiedi"];
    const tactFasiFields = [
      "fasePossCostruzioneBasso", "fasePossProgressione", "fasePossAmpiezza", "fasePossProfonditaCorsa", "fasePossLastPass", "fasePossFinalizzazione",
      "faseNonPossPressingAlto", "faseNonPossDuelliDif", "faseNonPossCopertura", "faseNonPossAggressivita", "faseNonPossOrdineFase", "faseNonPossRiconquista",
      "transPosVelocitaReazione", "transPosScattoProfonditaTrans", "transPosDecisione",
      "transNegPressingImm", "transNegRientro", "transNegOrg",
    ];

    const updates: any = {
      ...body,
      updatedAt: new Date(),
    };
    // Recalculate scores if relevant fields present
    if (techFields.some((f) => f in body)) updates.techScore = avg(techFields, { ...body });
    if (tactFasiFields.some((f) => f in body)) updates.tactScore = avg(tactFasiFields, { ...body });
    if (physFields.some((f) => f in body)) updates.physScore = avg(physFields, { ...body });
    if (mentFields.some((f) => f in body)) updates.mentScore = avg(mentFields, { ...body });
    if (gkFields.some((f) => f in body)) updates.gkScore = avg(gkFields, { ...body });
    if ("infortuni" in body) updates.infortuni = typeof body.infortuni === "string" ? body.infortuni : JSON.stringify(body.infortuni);
    if ("mediaUploads" in body) updates.mediaUploads = typeof body.mediaUploads === "string" ? body.mediaUploads : JSON.stringify(body.mediaUploads);
    if ("mediaLinks" in body) updates.mediaLinks = typeof body.mediaLinks === "string" ? body.mediaLinks : JSON.stringify(body.mediaLinks);

    const [report] = await db
      .update(schema.scoutingReports)
      .set(updates)
      .where(and(eq(schema.scoutingReports.id, id), eq(schema.scoutingReports.scoutId, user.id)))
      .returning();

    if (!report) return c.json({ message: "Not found" }, 404);
    return c.json({ report }, 200);
  })

  // ── DELETE ──────────────────────────────────────────────────────────────
  .delete("/:id", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const [existing] = await db.select({ id: schema.scoutingReports.id })
      .from(schema.scoutingReports)
      .where(and(eq(schema.scoutingReports.id, id), eq(schema.scoutingReports.scoutId, user.id)));
    if (!existing) return c.json({ message: "Report non trovato" }, 404);
    await db
      .delete(schema.scoutingReports)
      .where(and(eq(schema.scoutingReports.id, id), eq(schema.scoutingReports.scoutId, user.id)));
    return c.json({ success: true }, 200);
  });
