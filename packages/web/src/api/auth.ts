import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./database";

const ADMIN_EMAIL = "tommymonterossi@gmail.com";
const RESEND_API_KEY = process.env.RESEND_API_KEY!;

export async function sendAdminNotification(userName: string, userEmail: string) {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "T-ScoutID <onboarding@resend.dev>",
        to: [ADMIN_EMAIL],
        subject: `Nuovo utente registrato: ${userName}`,
        html: `
          <div style="font-family: sans-serif; background: #080810; color: #f8fafc; padding: 40px; max-width: 500px; margin: 0 auto; border-radius: 16px;">
            <h2 style="color: #a3e635; font-size: 22px; margin: 0 0 16px 0;">🆕 Nuovo iscritto su T-ScoutID</h2>
            <p style="margin: 0 0 8px 0; color: #94a3b8;">Nome: <strong style="color:#f8fafc">${userName}</strong></p>
            <p style="margin: 0 0 24px 0; color: #94a3b8;">Email: <strong style="color:#f8fafc">${userEmail}</strong></p>
            <p style="color: #475569; font-size: 13px;">Registrato il ${new Date().toLocaleDateString("it-IT", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
            <hr style="border:none;border-top:1px solid #1e1e30;margin:20px 0;" />
            <a href="https://1u4actj105qsmiv77gyem-preview-4200.runable.site/admin/users" style="background:#a3e635;color:#000;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:10px;display:inline-block;font-size:13px;">Gestisci Utenti →</a>
          </div>
        `,
      }),
    });
    const body = await res.json();
    console.log("[auth] notifica email:", res.status, JSON.stringify(body));
  } catch (err) {
    console.error("[auth] email notifica fallita:", err);
  }
}

export const auth = betterAuth({
  basePath: "/api/auth",
  baseURL: process.env.WEBSITE_URL,
  database: drizzleAdapter(db, { provider: "sqlite" }),
  emailAndPassword: { enabled: true },
  secret: process.env.BETTER_AUTH_SECRET,
  advanced: {
    disableCsrfCheck: true,
    disableOriginCheck: true,
    crossSubDomainCookies: {
      enabled: true,
    },
    defaultCookieAttributes: {
      sameSite: "none",
      secure: true,
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user: any) => {
          await sendAdminNotification(user.name ?? "Nuovo Scout", user.email ?? "");
        },
      },
    },
  },
});
