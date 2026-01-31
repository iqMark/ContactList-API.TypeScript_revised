import crypto from "node:crypto";
import type {
  Contact,
  CreateContactInput,
  PatchContactInput,
  UpdateContactInput
} from "../models/contact.types.js";
import { readAllContacts, writeAllContacts } from "../repositories/contacts.repository.js";
// =============================================================================================================================

function nowIso(): string {
  return new Date().toISOString();
}

function generateId(): string {
  // Built-in Node (no extra libraries)
  return crypto.randomUUID();
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

function isValidEmail(email: string): boolean {
  // Practical (not perfect) email pattern, good enough for most APIs
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
  return re.test(email.trim());
}

function normalizePhone(input: string): string {
  // Keep digits + leading plus (E.164-ish), remove spaces/dashes/()
  const trimmed = input.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/[^\d]/g, "");
  return hasPlus ? `+${digits}` : digits;
}

function isValidPhone(phone: string): boolean {
  // Accept:
  // - 10 digits (common NA)
  // - E.164-ish: 11–15 digits (optionally with +)
  const normalized = normalizePhone(phone);
  const digitsOnly = normalized.startsWith("+") ? normalized.slice(1) : normalized;

  if (!/^\d+$/.test(digitsOnly)) return false;
  if (digitsOnly.length === 10) return true;
  return digitsOnly.length >= 11 && digitsOnly.length <= 15;
}

/* Prior original fns ==    replaced  ======================================================================================================//
function validateCreate(input: any): asserts input is CreateContactInput {
  if (!isNonEmptyString(input?.firstName)) throw new Error("firstName is required");
  if (!isNonEmptyString(input?.lastName)) throw new Error("lastName is required");
  if (input?.email !== undefined && typeof input.email !== "string") throw new Error("email must be a string");
  if (input?.phone !== undefined && typeof input.phone !== "string") throw new Error("phone must be a string");
}

function validateUpdate(input: any): asserts input is UpdateContactInput {
  if (!isNonEmptyString(input?.firstName)) throw new Error("firstName is required");
  if (!isNonEmptyString(input?.lastName)) throw new Error("lastName is required");
  if (input?.email !== undefined && typeof input.email !== "string") throw new Error("email must be a string");
  if (input?.phone !== undefined && typeof input.phone !== "string") throw new Error("phone must be a string");
}

function validatePatch(input: any): asserts input is PatchContactInput {
  if (input?.firstName !== undefined && typeof input.firstName !== "string") throw new Error("firstName must be a string");
  if (input?.lastName !== undefined && typeof input.lastName !== "string") throw new Error("lastName must be a string");
  if (input?.email !== undefined && typeof input.email !== "string") throw new Error("email must be a string");
  if (input?.phone !== undefined && typeof input.phone !== "string") throw new Error("phone must be a string");
}
//==============================================================================================================================*/

function validateCreate(input: any): asserts input is CreateContactInput {
  if (!isNonEmptyString(input?.firstName)) throw new Error("firstName is required");
  if (!isNonEmptyString(input?.lastName)) throw new Error("lastName is required");

  if (input?.email !== undefined) {
    if (typeof input.email !== "string") throw new Error("email must be a string");
    if (input.email.trim().length > 0 && !isValidEmail(input.email)) {
      throw new Error("email is not valid");
    }
  }

  if (input?.phone !== undefined) {
    if (typeof input.phone !== "string") throw new Error("phone must be a string");
    if (input.phone.trim().length > 0 && !isValidPhone(input.phone)) {
      throw new Error("phone is not valid");
    }
  }
}

function validateUpdate(input: any): asserts input is UpdateContactInput {
  if (!isNonEmptyString(input?.firstName)) throw new Error("firstName is required");
  if (!isNonEmptyString(input?.lastName)) throw new Error("lastName is required");

  if (input?.email !== undefined) {
    if (typeof input.email !== "string") throw new Error("email must be a string");
    if (input.email.trim().length > 0 && !isValidEmail(input.email)) {
      throw new Error("email is not valid");
    }
  }

  if (input?.phone !== undefined) {
    if (typeof input.phone !== "string") throw new Error("phone must be a string");
    if (input.phone.trim().length > 0 && !isValidPhone(input.phone)) {
      throw new Error("phone is not valid");
    }
  }
}

function validatePatch(input: any): asserts input is PatchContactInput {
  if (input?.firstName !== undefined && typeof input.firstName !== "string") {
    throw new Error("firstName must be a string");
  }
  if (input?.lastName !== undefined && typeof input.lastName !== "string") {
    throw new Error("lastName must be a string");
  }

  if (input?.email !== undefined) {
    if (typeof input.email !== "string") throw new Error("email must be a string");
    if (input.email.trim().length > 0 && !isValidEmail(input.email)) {
      throw new Error("email is not valid");
    }
  }

  if (input?.phone !== undefined) {
    if (typeof input.phone !== "string") throw new Error("phone must be a string");
    if (input.phone.trim().length > 0 && !isValidPhone(input.phone)) {
      throw new Error("phone is not valid");
    }
  }
}

export async function getContacts(): Promise<Contact[]> {
  return readAllContacts();
}

export async function searchContacts(filters: {
  name?: string;
  email?: string;
  phone?: string;
}): Promise<Contact[]> {
  const contacts = await readAllContacts();

  const nameQ = filters.name?.trim().toLowerCase();
  const emailQ = filters.email?.trim().toLowerCase();
  const phoneQ = filters.phone?.trim() ? normalizePhone(filters.phone) : undefined;

  return contacts.filter((c) => {
    const fullName = `${c.firstName} ${c.lastName}`.toLowerCase();

    const nameOk = nameQ ? fullName.includes(nameQ) : true;
    const emailOk = emailQ ? (c.email ?? "").toLowerCase().includes(emailQ) : true;

    const phoneOk = phoneQ
      ? normalizePhone(c.phone ?? "") === phoneQ
      : true;

    return nameOk && emailOk && phoneOk;
  });
}


export async function getContactById(id: string): Promise<Contact | null> {
  const contacts = await readAllContacts();
  return contacts.find(c => c.id === id) ?? null;
}

export async function createContact(body: unknown): Promise<Contact> {
  validateCreate(body);

  const contacts = await readAllContacts();
  const timestamp = nowIso();

  const newContact: Contact = {
    id: generateId(),
    firstName: body.firstName.trim(),
    lastName: body.lastName.trim(),
    email: body.email?.trim() || undefined,
    phone: body.phone?.trim() ? normalizePhone(body.phone): undefined,
    createdAt: timestamp,
    updatedAt: timestamp
  };

  contacts.push(newContact);
  await writeAllContacts(contacts);

  return newContact;
}

export async function updateContact(id: string, body: unknown): Promise<Contact | null> {
  validateUpdate(body);

  const contacts = await readAllContacts();
  const idx = contacts.findIndex(c => c.id === id);
  if (idx === -1) return null;

  const updated: Contact = {
    ...contacts[idx],
    firstName: body.firstName.trim(),
    lastName: body.lastName.trim(),
    email: body.email?.trim() || undefined,
    phone: body.phone?.trim() ? normalizePhone(body.phone): undefined,
    updatedAt: nowIso()
  };

  contacts[idx] = updated;
  await writeAllContacts(contacts);

  return updated;
}

export async function patchContact(id: string, body: unknown): Promise<Contact | null> {
  validatePatch(body);

  const contacts = await readAllContacts();
  const idx = contacts.findIndex(c => c.id === id);
  if (idx === -1) return null;

  const existing = contacts[idx];

  const updated: Contact = {
    ...existing,
    firstName: typeof body.firstName === "string" ? body.firstName.trim() : existing.firstName,
    lastName: typeof body.lastName === "string" ? body.lastName.trim() : existing.lastName,
    email: typeof body.email === "string" ? body.email.trim() : existing.email,
   phone: typeof body.phone === "string" ? (body.phone.trim() ? normalizePhone(body.phone): undefined) : existing.phone,
    updatedAt: nowIso()
  };

  contacts[idx] = updated;
  await writeAllContacts(contacts);

  return updated;
}

export async function deleteContact(id: string): Promise<boolean> {
  const contacts = await readAllContacts();
  const next = contacts.filter(c => c.id !== id);

  if (next.length === contacts.length) return false;

  await writeAllContacts(next);
  return true;
}
