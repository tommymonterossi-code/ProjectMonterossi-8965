import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { db } from "../database";
import { account, user } from "../database/auth-schema";
import { auth } from "../auth";

const router = new Hono();

router.post("/reset-test-password", async (c) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  const email = session?.user?.email;
  if (email !== "tommymonterossi@gmail.com") {
    return c.json({ error: "forbidden" }, 403);
  }

  const targetEmail = "test@scoutid.it";
  const newPassword = "ScoutID2024!";

  const u = await db.select().from(user).where(eq(user.email, targetEmail)).get();
  if (!u) return c.json({ error: "user_not_found" }, 404);

  const accounts = await db.select().from(account).where(eq(account.userId, u.id)).all();
  const cred = accounts.find((a) => a.providerId === "credential");
  if (!cred) return c.json({ error: "credential_account_not_found" }, 404);

  // Set plaintext password; better-auth will use it on credential sign-in after update.
  await db.update(account).set({ password: newPassword }).where(eq(account.id, cred.id));

  return c.json({ ok: true, email: targetEmail, password: newPassword });
});

export default router;
