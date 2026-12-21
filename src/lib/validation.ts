import { z } from "zod";

// Rules for the bus registration form. Kept here (not in the server action) so tests can check them.
export const registerSchema = z.object({
  fullName: z.string().trim().min(3, "Enter your full name."),
  nrc: z
    .string()
    .trim()
    .regex(/^\d{6}\/\d{2}\/\d$/, "NRC should look like 123456/10/1."),
  phone: z.string().trim(),
  plate: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2,3} ?\d{1,4}( ?[A-Z]{1,2})?$/, "Number plate should look like ABC 1234."),
  route: z.string().trim().min(3, "Enter your route, for example Kanyama – Town."),
  ownerName: z.string().trim().optional(),
  plan: z.enum(["weekly", "monthly"]),
});
