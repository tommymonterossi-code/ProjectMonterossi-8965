import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, desc } from "drizzle-orm";
import { authMiddleware, requireAuth } from "../middleware/auth";
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

const ADMIN_EMAIL = "tommymonterossi@gmail.com";

// better-auth user table (managed by better-auth, we just read it)
const users = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email"),
  createdAt: integer("created_at", { mode: "timestamp" }),
});

function requireAdmin() {
  return async (c: any, next: any) => {
    const user = c.get("user");
    if (!user || user.email !== ADMIN_EMAIL) {
      return c.json({ message: "Accesso negato" }, 403);
    }
    await next();
  };
}

export const admin = new Hono()
  .use(authMiddleware)
  .use(requireAuth)
  .use(requireAdmin())

  // Lista utenti con stats
  .get("/users", async (c) => {
    const rows = await db
      .select({
        profile: schema.scoutProfiles,
        user: {
          id: users.id,
          name: users.name,
          email: users.email,
          createdAt: users.createdAt,
        },
      })
      .from(schema.scoutProfiles)
      .leftJoin(users, eq(schema.scoutProfiles.userId, users.id))
      .orderBy(desc(schema.scoutProfiles.createdAt));

    const result = await Promise.all(
      rows.map(async (u) => {
        const reports = await db
          .select({ id: schema.scoutingReports.id })
          .from(schema.scoutingReports)
          .where(eq(schema.scoutingReports.scoutId, u.profile.userId));

        const playersList = await db
          .select({ id: schema.players.id })
          .from(schema.players)
          .where(eq(schema.players.scoutId, u.profile.userId));

        return {
          ...u,
          reportCount: reports.length,
          playerCount: playersList.length,
        };
      })
    );

    return c.json({ users: result }, 200);
  })

  // Cambia piano utente
  .patch("/users/:userId/plan", async (c) => {
    const { userId } = c.req.param();
    const { plan } = await c.req.json();
    if (!["free", "pro", "elite"].includes(plan)) {
      return c.json({ message: "Piano non valido" }, 400);
    }
    await db
      .update(schema.scoutProfiles)
      .set({ plan, updatedAt: new Date() })
      .where(eq(schema.scoutProfiles.userId, userId));
    return c.json({ success: true }, 200);
  });
