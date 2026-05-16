import { Hono } from "hono";
import { cors } from "hono/cors";
import { auth } from "./auth";
import { players } from "./routes/players";
import { evaluations } from "./routes/evaluations";
import { scoutingReports } from "./routes/scouting-reports";
import { matches } from "./routes/matches";
import { watchlistRoute } from "./routes/watchlist";
import { scouts } from "./routes/scouts";
import { coaches } from "./routes/coaches";
import { upload } from "./routes/upload";
import { sharePublic, shareProtected, playerSharePublic, playerShareProtected } from "./routes/share";
import { admin } from "./routes/admin";
import { triageContact } from "./agent/index";
import { sendEmail } from "../services/email";

const app = new Hono()
  .use(cors({ origin: "*", credentials: true }))
  .on(["GET", "POST"], "/api/auth/*", (c) => auth.handler(c.req.raw))
  .basePath("api")
  .get("/health", (c) => c.json({ status: "ok", app: "T-ScoutID" }, 200))
  .route("/players", players)
  .route("/evaluations", evaluations)
  .route("/reports", scoutingReports)
  .route("/share", sharePublic)
  .route("/reports/share", shareProtected)
  .route("/players/share", playerSharePublic)
  .route("/players/share", playerShareProtected)
  .route("/matches", matches)
  .route("/watchlist", watchlistRoute)
  .route("/scouts", scouts)
  .route("/coaches", coaches)
  .route("/upload", upload)
  .route("/admin", admin)
  .post("/agent/messages", async (c) => {
    try {
      const { message } = await c.req.json();
      const text = String(message ?? "").trim();

      if (!text) {
        return c.json({ reply: "Scrivi un messaggio per iniziare." }, 200);
      }

      // Smart responses based on keywords until AI gateway is configured
      const lower = text.toLowerCase();

      let reply: string;
      if (lower.includes("prezzo") || lower.includes("costo") || lower.includes("price") || lower.includes("abbonamento")) {
        reply = "Per info su piani e prezzi, contattaci direttamente. Possiamo personalizzare l'offerta per le tue esigenze di scouting.";
      } else if (lower.includes("giocatore") || lower.includes("player") || lower.includes("scout")) {
        reply = "T-ScoutID ti permette di gestire valutazioni, report e watchlist per i tuoi giocatori. Vai alla dashboard per iniziare.";
      } else if (lower.includes("urgente") || lower.includes("urgent") || lower.includes("problema") || lower.includes("bug")) {
        reply = "Ho segnalato il tuo messaggio come urgente. Ti ricontatteremo al più presto a tommymonterossi@gmail.com.";
      } else if (lower.includes("ciao") || lower.includes("hello") || lower.includes("hi") || lower.includes("salve")) {
        reply = "Ciao! Sono T-ScoutID, il tuo assistente per lo scouting calcistico. Come posso aiutarti?";
      } else {
        reply = "Messaggio ricevuto! Al momento rispondo con risposte predefinite. L'AI completa sarà attiva a breve. Per richieste urgenti, scrivi 'urgente' nel messaggio.";
      }

      return c.json({ reply }, 200);
    } catch {
      return c.json({ reply: "Si è verificato un errore. Riprova tra poco." }, 500);
    }
  })
  .post("/contact/urgent", async (c) => {
    try {
      const { name, email, message } = await c.req.json();
      await sendEmail({
        to: "tommymonterossi@gmail.com",
        subject: `[T-ScoutID Urgent] ${name ?? "Nuovo contatto"}`,
        text: `${message}\n\nFrom: ${name ?? "-"} <${email ?? "-"}>`,
        replyTo: email,
      });
      return c.json({ success: true }, 200);
    } catch {
      return c.json({ success: false, error: "Email non inviata" }, 500);
    }
  });

export type AppType = typeof app;
export default app;
