import { contactServices } from "./content";
import { SITE } from "./site";

export type ContactFields = {
  name: string;
  email: string;
  company: string;
  serviceInterest: string;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const allowedServices = new Set(contactServices.map((item) => item.value));

export function validateContact(values: ContactFields): ContactErrors {
  const errors: ContactErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const company = values.company.trim();
  const message = values.message.trim();

  if (name.length < 2) errors.name = "Name must be at least 2 characters";
  else if (name.length > 200) errors.name = "Name is too long";

  if (!EMAIL.test(email)) errors.email = "Invalid email address";
  else if (email.length > 320) errors.email = "Invalid email address";

  if (company.length < 2) errors.company = "Company name must be at least 2 characters";
  else if (company.length > 200) errors.company = "Company name is too long";

  if (!values.serviceInterest) errors.serviceInterest = "Please select a service";
  else if (!allowedServices.has(values.serviceInterest)) errors.serviceInterest = "Please select a service";

  if (message.length < 10) errors.message = "Message must be at least 10 characters";
  else if (message.length > 5000) errors.message = "Message is too long";

  return errors;
}

export function serviceLabel(id: string) {
  return contactServices.find((item) => item.value === id)?.label ?? id;
}

export function mailtoFor(values: ContactFields) {
  const label = serviceLabel(values.serviceInterest);
  const subject = encodeURIComponent(`Perseus inquiry — ${label}`);
  const body = encodeURIComponent(
    `Name: ${values.name.trim()}\nEmail: ${values.email.trim()}\nCompany: ${values.company.trim()}\nService: ${label}\n\n${values.message.trim()}`,
  );
  return `mailto:${SITE.email}?subject=${subject}&body=${body}`;
}
