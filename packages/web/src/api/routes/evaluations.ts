import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and, desc } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";
import { randomUUID } from "crypto";

export const evaluations = new Hono()
  .use(authMiddleware)
  .use(requireAuth)
  // Create evaluation
  .post("/", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const id = randomUUID();
    // Calculate section scores
    const techFields = ["techPrimoControllo","techPassaggioCort","techPassaggioLungo","techDribbling","techTiro","techCross","techColpoTesta","techPiedelDebole"];
    const tactFields = ["tactPosizionamento","tactLetturaGioco","tactPressing","tactTransizioni","tactMovimentoSenzaPalla","tactCompOrdineFase"];
    const physFields = ["physVelocita","physAccelerazione","physForza","physResistenza","physSalto","physAgilita","physCoordinazione"];
    const mentFields = ["mentPersonalita","mentLeadership","mentCoraggio","mentConcentrazione","mentGestionePressione","mentDeterminazione"];
    const gkFields = ["gkPresa","gkUsciteBasse","gkUsciteAlte","gkRinvii","gkRiflessi","gkComunicazione","gkPiedi"];
    const avg = (fields: string[]) => {
      const vals = fields.map(f => body[f]).filter(v => v != null && v > 0);
      return vals.length ? vals.reduce((a: number, b: number) => a + b, 0) / vals.length : null;
    };
    const data = {
      ...body,
      id,
      scoutId: user.id,
      techScore: avg(techFields),
      tactScore: avg(tactFields),
      physScore: avg(physFields),
      mentScore: avg(mentFields),
      gkScore: avg(gkFields),
    };
    const [evaluation] = await db.insert(schema.playerEvaluations).values(data).returning();

    // Re-compute aggregate scores across all evaluations for this player
    const allEvals = await db.select().from(schema.playerEvaluations)
      .where(and(eq(schema.playerEvaluations.playerId, body.playerId), eq(schema.playerEvaluations.scoutId, user.id)));
    const avgOver = (field: string) => {
      const vals = allEvals.map((e: any) => e[field]).filter((v: any) => v != null && v > 0);
      return vals.length ? (vals as number[]).reduce((a, b) => a + b, 0) / vals.length : null;
    };
    const playerUpdate: Record<string, any> = { updatedAt: new Date() };
    const techAvg = avgOver("techScore");
    const tactAvg = avgOver("tactScore");
    const mentAvg = avgOver("mentScore");
    if (techAvg != null) playerUpdate.techScore = techAvg;
    if (tactAvg != null) playerUpdate.tactScore = tactAvg;
    if (mentAvg != null) playerUpdate.mentScore = mentAvg;
    if (body.globalRating) playerUpdate.overallRating = body.globalRating;
    await db.update(schema.players)
      .set(playerUpdate)
      .where(and(eq(schema.players.id, body.playerId), eq(schema.players.scoutId, user.id)));

    return c.json({ evaluation }, 201);
  })
  // Get evaluations for a player
  .get("/player/:playerId", async (c) => {
    const user = c.get("user")!;
    const { playerId } = c.req.param();
    const list = await db.select().from(schema.playerEvaluations)
      .where(and(eq(schema.playerEvaluations.playerId, playerId), eq(schema.playerEvaluations.scoutId, user.id)))
      .orderBy(desc(schema.playerEvaluations.createdAt));
    return c.json({ evaluations: list }, 200);
  })
  // Get single
  .get("/:id", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const [ev] = await db.select().from(schema.playerEvaluations)
      .where(and(eq(schema.playerEvaluations.id, id), eq(schema.playerEvaluations.scoutId, user.id)));
    if (!ev) return c.json({ message: "Not found" }, 404);
    return c.json({ evaluation: ev }, 200);
  })
  // Delete
  .delete("/:id", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    await db.delete(schema.playerEvaluations)
      .where(and(eq(schema.playerEvaluations.id, id), eq(schema.playerEvaluations.scoutId, user.id)));
    return c.json({ success: true }, 200);
  });
