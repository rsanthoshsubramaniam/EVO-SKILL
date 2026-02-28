import "dotenv/config";
import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("skillfuture.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    profile TEXT,
    skills TEXT,
    target_role TEXT
  );
  CREATE TABLE IF NOT EXISTS market_trends (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    skill_name TEXT,
    demand_pct REAL,
    growth_rate REAL,
    category TEXT,
    forecast TEXT,
    last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/trends", (req, res) => {
    const trends = db.prepare("SELECT * FROM market_trends ORDER BY demand_pct DESC").all();
    res.json(trends);
  });

  app.post("/api/trends", (req, res) => {
    const trends = req.body;
    if (!Array.isArray(trends)) {
      return res.status(400).json({ error: "Invalid data format" });
    }

    db.prepare("DELETE FROM market_trends").run();
    const insert = db.prepare("INSERT INTO market_trends (skill_name, demand_pct, growth_rate, category, forecast) VALUES (?, ?, ?, ?, ?)");
    
    const transaction = db.transaction((items) => {
      for (const t of items) {
        insert.run(t.skill_name, t.demand_pct, t.growth_rate, t.category, t.forecast);
      }
    });

    transaction(trends);
    res.json({ status: "ok" });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    // Check if we are in production and the dist folder exists
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      const indexPath = path.join(distPath, "index.html");
      res.sendFile(indexPath, (err) => {
        if (err) {
          res.status(404).send("Production build not found. Please run 'npm run build' first.");
        }
      });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
    if (!process.env.GEMINI_API_KEY) {
      console.warn("\x1b[33m%s\x1b[0m", "WARNING: GEMINI_API_KEY is not set in environment variables.");
      console.warn("\x1b[33m%s\x1b[0m", "AI services will not work correctly until you provide an API key.");
    }
  });
}

startServer();
