export type AlphaFields = {
  email: string;
  name: string;
  company: string;
};

export type AlphaErrors = Partial<Record<keyof AlphaFields, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateAlpha(values: AlphaFields): AlphaErrors {
  const errors: AlphaErrors = {};
  const email = values.email.trim();
  const name = values.name.trim();
  const company = values.company.trim();

  if (!EMAIL.test(email)) errors.email = "Invalid email address";
  else if (email.length > 320) errors.email = "Invalid email address";

  if (name.length > 200) errors.name = "Name is too long";
  if (company.length > 200) errors.company = "Company name is too long";

  return errors;
}
