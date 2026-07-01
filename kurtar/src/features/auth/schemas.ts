import { z } from 'zod';

// Use a plain regex for email so we don't depend on zod's format-API specifics.
// Error messages are i18n keys, resolved with t() at render time.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const loginSchema = z.object({
  email: z.string().regex(EMAIL_RE, 'auth.emailRequired'),
  password: z.string().min(6, 'auth.passwordMin'),
});
export type LoginForm = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().min(2, 'auth.nameRequired'),
  email: z.string().regex(EMAIL_RE, 'auth.emailRequired'),
  password: z.string().min(6, 'auth.passwordMin'),
  phone: z.string().optional(),
});
export type RegisterForm = z.infer<typeof registerSchema>;
