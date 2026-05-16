import { Hono } from "hono";
import { authMiddleware, requireAuth } from "../middleware/auth";
import { randomUUID } from "crypto";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";

const UPLOAD_DIR = join(process.cwd(), "public", "uploads");

export const upload = new Hono()
  .use(authMiddleware)
  .use(requireAuth)
  .post("/", async (c) => {
    try {
      await mkdir(UPLOAD_DIR, { recursive: true });
      const body = await c.req.parseBody();
      const file = body["file"];
      if (!file || typeof file === "string") {
        return c.json({ message: "No file provided" }, 400);
      }
      const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
      const filename = `${randomUUID()}.${ext}`;
      const buffer = await file.arrayBuffer();
      await writeFile(join(UPLOAD_DIR, filename), Buffer.from(buffer));
      return c.json({ url: `/uploads/${filename}`, filename }, 200);
    } catch (err) {
      return c.json({ message: "Upload failed" }, 500);
    }
  });
