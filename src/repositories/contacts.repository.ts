import { promises as fs } from "node:fs";
import path from "node:path";
import { CONTACTS_FILE_PATH } from "../utils/filePaths.js";
import type { Contact } from "../models/contact.types.js";

async function ensureFileExists(): Promise<void> {
  try {
    await fs.access(CONTACTS_FILE_PATH);
  } catch {
    await fs.mkdir(path.dirname(CONTACTS_FILE_PATH), { recursive: true });
    await fs.writeFile(CONTACTS_FILE_PATH, "[]", "utf-8");
  }
}

export async function readAllContacts(): Promise<Contact[]> {
  await ensureFileExists();
  const raw = await fs.readFile(CONTACTS_FILE_PATH, "utf-8");

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Contact[]) : [];
  } catch {
    return [];
  }
}

export async function writeAllContacts(contacts: Contact[]): Promise<void> {
  await ensureFileExists();

  // Atomic-ish write: write temp then rename
  const tmpPath = `${CONTACTS_FILE_PATH}.tmp`;
  const data = JSON.stringify(contacts, null, 2);

  await fs.writeFile(tmpPath, data, "utf-8");
  await fs.rename(tmpPath, CONTACTS_FILE_PATH);
}
