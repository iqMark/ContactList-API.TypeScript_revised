import { Router } from "express";
import {
  createOneContact,
  deleteOneContact,
  getOneContact,
  listContacts,
  patchOneContact,
  putOneContact
} from "../controllers/contacts.controller.js";

export const contactsRouter = Router();

contactsRouter.get("/", listContacts);
contactsRouter.get("/:id", getOneContact);
contactsRouter.post("/", createOneContact);
contactsRouter.put("/:id", putOneContact);
contactsRouter.patch("/:id", patchOneContact);
contactsRouter.delete("/:id", deleteOneContact);
