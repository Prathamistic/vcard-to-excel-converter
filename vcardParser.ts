
import { Contact } from './types';

/**
 * Parses a vCard string into an array of Contact objects.
 * Mimics the logic of vcf2csv by iterating through lines and extracting specific fields.
 */
export const parseVcfContent = (content: string): Contact[] => {
  const contacts: Contact[] = [];
  
  // Normalize line endings and handle unfolded lines (vCard spec: lines starting with space/tab are continuations)
  const normalizedContent = content.replace(/\r\n/g, '\n').replace(/\n[ \t]/g, '');
  
  // Split by BEGIN:VCARD to handle multi-contact files
  const vcardBlocks = normalizedContent.split(/BEGIN:VCARD/i).filter(block => block.trim() !== '');

  for (const block of vcardBlocks) {
    const lines = block.split('\n');
    const contact: Contact = {
      fullName: '',
      lastName: '',
      firstName: '',
      organization: '',
      title: '',
      email: '',
      phone: '',
      address: '',
      notes: ''
    };

    const emails: string[] = [];
    const phones: string[] = [];

    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine) continue;

      // Split line into TAG:VALUE
      const colonIndex = trimmedLine.indexOf(':');
      if (colonIndex === -1) continue;

      const fullTag = trimmedLine.substring(0, colonIndex).toUpperCase();
      const value = trimmedLine.substring(colonIndex + 1);
      
      // Basic tag name without parameters (e.g., EMAIL;TYPE=WORK -> EMAIL)
      const tag = fullTag.split(';')[0];

      switch (tag) {
        case 'FN':
          contact.fullName = decodeQuotedPrintable(value);
          break;
        case 'N':
          const parts = value.split(';');
          contact.lastName = decodeQuotedPrintable(parts[0] || '');
          contact.firstName = decodeQuotedPrintable(parts[1] || '');
          break;
        case 'ORG':
          contact.organization = decodeQuotedPrintable(value.replace(/;/g, ' '));
          break;
        case 'TITLE':
          contact.title = decodeQuotedPrintable(value);
          break;
        case 'EMAIL':
          emails.push(value);
          break;
        case 'TEL':
          phones.push(value);
          break;
        case 'ADR':
          // ADR is usually: POB;EXT;STREET;CITY;REGION;POSTCODE;COUNTRY
          const addrParts = value.split(';').map(p => decodeQuotedPrintable(p).trim()).filter(p => p !== '');
          contact.address = addrParts.join(', ');
          break;
        case 'NOTE':
          contact.notes = decodeQuotedPrintable(value);
          break;
      }
    }

    // Aggregate multiple emails and phones
    contact.email = emails.join('; ');
    contact.phone = phones.join('; ');

    // If FN is missing, try to construct from N
    if (!contact.fullName && (contact.firstName || contact.lastName)) {
      contact.fullName = `${contact.firstName} ${contact.lastName}`.trim();
    }

    // Only add if we have at least some identifiable information
    if (contact.fullName || contact.email || contact.phone || contact.organization) {
      contacts.push(contact);
    }
  }

  return contacts;
};

/**
 * Basic decoding for Quoted-Printable encoded strings often found in vCards.
 */
function decodeQuotedPrintable(str: string): string {
  // Simple check if encoding is indicated in parameters (vcf2csv logic)
  // This is a simplified version of QP decoding
  return str
    .replace(/=([0-9A-F]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/=\n/g, '')
    .trim();
}
