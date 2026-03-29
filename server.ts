import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API routes
  app.use(express.json());

  const submissions = {
    contacts: [] as any[],
    complains: [] as any[],
    meetings: [] as any[]
  };

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", school: "Modern Public School" });
  });

  app.get("/api/submissions", (req, res) => {
    res.json(submissions);
  });

  app.post("/api/contact", (req, res) => {
    submissions.contacts.push({ ...req.body, id: Date.now(), date: new Date().toISOString() });
    res.status(201).json({ message: "Contact received" });
  });

  app.post("/api/complain", (req, res) => {
    submissions.complains.push({ ...req.body, id: Date.now(), date: new Date().toISOString() });
    res.status(201).json({ message: "Complain received" });
  });

  app.post("/api/meeting", (req, res) => {
    submissions.meetings.push({ ...req.body, id: Date.now(), date: new Date().toISOString() });
    res.status(201).json({ message: "Meeting scheduled" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
