
export interface Contact {
  fullName: string;
  lastName: string;
  firstName: string;
  organization: string;
  title: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
}

export interface ParseResult {
  contacts: Contact[];
  fileName: string;
  success: boolean;
  error?: string;
}
