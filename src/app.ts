import express from "express";
import { contactsRouter } from "./routes/contacts.routes.js";

export function createApp() {
  const app = express();

  app.use(express.json());

  app.get("/health", (_req, res) => res.json({ ok: true }));

  app.use("/contacts", contactsRouter);

  // Basic 404
  app.use((_req, res) => res.status(404).json({ error: "Route not found" }));

  return app;
}
