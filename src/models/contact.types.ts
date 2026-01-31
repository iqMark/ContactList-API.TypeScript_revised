export type Contact = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  createdAt: string; // ISO
  updatedAt: string; // ISO
};

export type CreateContactInput = {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
};

export type UpdateContactInput = {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
};

export type PatchContactInput = Partial<UpdateContactInput>;
