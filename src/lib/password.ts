import bcrypt from "bcryptjs";

const COST = 12;
export async function hashPassword(pw: string) {
  return bcrypt.hash(pw, COST);
}
export async function verifyPassword(pw: string, hash: string) {
  return bcrypt.compare(pw, hash);
}
/** Au moins 10 caractères, une lettre et un chiffre. */
export function passwordProblem(pw: string): string | null {
  if (pw.length < 10) return "Le mot de passe doit contenir au moins 10 caractères.";
  if (pw.length > 200) return "Le mot de passe est trop long.";
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return "Le mot de passe doit contenir au moins une lettre et un chiffre.";
  return null;
}
