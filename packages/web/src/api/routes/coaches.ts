import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, and, desc } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";
import { randomUUID } from "crypto";

export const coaches = new Hono()
  .use(authMiddleware)
  .use(requireAuth)
  .get("/", async (c) => {
    const user = c.get("user")!;
    const list = await db.select().from(schema.coachProfiles).where(eq(schema.coachProfiles.scoutId, user.id)).orderBy(desc(schema.coachProfiles.createdAt));
    return c.json({ coaches: list }, 200);
  })
  .get("/:id", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const [coach] = await db.select().from(schema.coachProfiles).where(and(eq(schema.coachProfiles.id, id), eq(schema.coachProfiles.scoutId, user.id)));
    if (!coach) return c.json({ message: "Coach not found" }, 404);
    return c.json({ coach }, 200);
  })
  .post("/", async (c) => {
    const user = c.get("user")!;
    const body = await c.req.json();
    const id = randomUUID();
    const [coach] = await db.insert(schema.coachProfiles).values({ id, scoutId: user.id, ...body }).returning();
    return c.json({ coach }, 201);
  })
  .put("/:id", async (c) => {
    const user = c.get("user")!;
    const { id } = c.req.param();
    const body = await c.req.json();
    const [coach] = await db.update(schema.coachProfiles).set({ ...body, updatedAt: new Date() }).where(and(eq(schema.coachProfiles.id, id), eq(schema.coachProfiles.scoutId, user.id))).returning();
    if (!coach) return c.json({ message: "Not found" }, 404);
    return c.json({ coach }, 200);
  });
