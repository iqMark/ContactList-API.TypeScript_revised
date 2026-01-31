import type { Request, Response } from "express";
import {
  createContact,
  deleteContact,
  getContactById,
  getContacts,
  patchContact,
  updateContact,
  searchContacts
} from "../services/contacts.service.js";

export async function listContacts(req: Request, res: Response) {
  const name = typeof req.query.name === "string" ? req.query.name : undefined;
  const email = typeof req.query.email === "string" ? req.query.email : undefined;
  const phone = typeof req.query.phone === "string" ? req.query.phone : undefined;

  // If no filters, return everything
  if (!name && !email && !phone) {
    const contacts = await getContacts();
    return res.json(contacts);
  }

  const filtered = await searchContacts({ name, email, phone });
  res.json(filtered);
}

export async function getOneContact(req: Request, res: Response) {
  const contact = await getContactById(req.params.id as string);
  if (!contact) return res.status(404).json({ error: "Contact not found" });
  res.json(contact);
}

export async function createOneContact(req: Request, res: Response) {
  try {
    const created = await createContact(req.body);
    res.status(201).json(created);
  } catch (err: any) {
    res.status(400).json({ error: err?.message ?? "Invalid request" });
  }
}

export async function putOneContact(req: Request, res: Response) {
  try {
    const updated = await updateContact(req.params.id as string, req.body);
    if (!updated) return res.status(404).json({ error: "Contact not found" });
    res.json(updated);
  } catch (err: any) {
    res.status(400).json({ error: err?.message ?? "Invalid request" });
  }
}

export async function patchOneContact(req: Request, res: Response) {
  try {
    const updated = await patchContact(req.params.id as string, req.body);
    if (!updated) return res.status(404).json({ error: "Contact not found" });
    res.json(updated);
  } catch (err: any) {
    res.status(400).json({ error: err?.message ?? "Invalid request" });
  }
}

export async function deleteOneContact(req: Request, res: Response) {
  const ok = await deleteContact(req.params.id as string);
  if (!ok) return res.status(404).json({ error: "Contact not found" });
  res.status(204).send();
}
