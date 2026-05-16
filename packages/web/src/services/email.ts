import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY || "");

export async function sendEmail({ to, subject, text, html, replyTo }: { to: string | string[]; subject: string; text?: string; html?: string; replyTo?: string }) {
  if (!process.env.RESEND_API_KEY) return null;
  const result = await resend.emails.send({
    from: "T-ScoutID <noreply@t-scoutid.com>",
    to: Array.isArray(to) ? to : [to],
    subject,
    text,
    html,
    replyTo,
  });
  return result.data;
}
