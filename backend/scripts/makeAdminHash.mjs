// Makes ADMIN_PASSWORD_HASH for Render. Run on YOUR laptop:
//   cd backend && node scripts/makeAdminHash.mjs
// Type the admin password twice (nothing is shown, nothing is saved or sent).
// Copy the printed $2b$12$... line into Render → Environment → ADMIN_PASSWORD_HASH.
import bcrypt from "bcryptjs";
import readline from "node:readline";

function ask(q) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (s) => { if (s.startsWith(q)) process.stdout.write(q); };   // hide what is typed
    rl.question(q, (a) => { rl.close(); process.stdout.write("\n"); resolve(a); });
  });
}

const a = await ask("Admin password (min 12 chars): ");
const b = await ask("Same password again: ");
if (a !== b) { console.error("The two passwords are different. Nothing made."); process.exit(1); }
if (a.length < 12) { console.error("Use at least 12 characters. Nothing made."); process.exit(1); }
console.log("\nADMIN_PASSWORD_HASH=" + (await bcrypt.hash(a, 12)));
