import { Hono } from "hono";
import { authMiddleware, requireAuth } from "../middleware/auth";

export const transcribe = new Hono()
  .use(authMiddleware)
  .use(requireAuth)
  .post("/audio", async (c) => {
    const body = await c.req.parseBody();
    const file = body["file"];
    if (!file || typeof file === "string") {
      return c.json({ message: "No audio file provided" }, 400);
    }

    // Local/basic mode: store a simple placeholder transcription path.
    // This is wired for a future real transcription engine.
    return c.json({
      text: "[Trascrizione locale/base] Caricato audio: " + file.name + ". Collegare il motore di trascrizione per ottenere il testo reale.",
      filename: file.name,
      duration: null,
    }, 200);
  });
