export interface ContactInput {
  name: string;
  email: string;
  phone: string;
  postcode: string;
  preferred: 'email' | 'phone';
  message: string;
  acknowledged: boolean;
}

export const emptyContact = (): ContactInput => ({ name: '', email: '', phone: '', postcode: '', preferred: 'email', message: '', acknowledged: false });

export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(c: ContactInput): ContactErrors {
  const e: ContactErrors = {};
  if (c.name.trim().length < 2) e.name = 'Enter your name.';
  if (!c.email.trim()) e.email = 'Enter your email address.';
  else if (!EMAIL.test(c.email.trim())) e.email = 'Enter an email address like name@example.com.';
  if (c.preferred === 'phone' && !c.phone.trim()) e.phone = 'Enter a phone number, or choose email as your preferred contact.';
  else if (c.phone.trim() && !/^[+\d][\d\s()-]{6,}$/.test(c.phone.trim())) e.phone = 'Enter a phone number using digits, spaces and an optional +.';
  if (!c.acknowledged) e.acknowledged = 'Please confirm you understand this is a demonstration.';
  return e;
}
