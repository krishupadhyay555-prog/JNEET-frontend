// Age in full years from "YYYY-MM-DD", birthdays counted in IST (same rule as backend/utils/age.js).
export function ageFromDob(dob) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) return null;
  const [y, m, d] = dob.split("-").map(Number);
  const born = new Date(Date.UTC(y, m - 1, d));
  if (born.getUTCFullYear() !== y || born.getUTCMonth() !== m - 1 || born.getUTCDate() !== d) return null;
  // Count birthdays in IST, exactly like the server (backend/utils/age.js).
  const now = new Date(Date.now() + 330 * 60000);
  if (born.getTime() > now.getTime()) return null;
  let age = now.getUTCFullYear() - y;
  const md = now.getUTCMonth() - (m - 1);
  if (md < 0 || (md === 0 && now.getUTCDate() < d)) age -= 1;
  return age;
}
