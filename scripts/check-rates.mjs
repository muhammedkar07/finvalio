import fs from "node:fs";
import path from "node:path";

const ratesPath = path.join(process.cwd(), "src", "data", "rates.json");
const bankRatesPath = path.join(process.cwd(), "src", "data", "bank-rates.json");
const data = JSON.parse(fs.readFileSync(ratesPath, "utf8"));
const bankData = JSON.parse(fs.readFileSync(bankRatesPath, "utf8"));

const today = new Date();
const lastUpdated = new Date(data.lastUpdated);
const daysSinceUpdate = Math.floor((today - lastUpdated) / (1000 * 60 * 60 * 24));

const bankLastUpdated = new Date(bankData.lastUpdated);
const daysSinceBankUpdate = Math.floor((today - bankLastUpdated) / (1000 * 60 * 60 * 24));

const dueOrUpcoming = [];
for (const ev of data.scheduledEvents || []) {
  const evDate = new Date(ev.date);
  const diffDays = Math.ceil((evDate - today) / (1000 * 60 * 60 * 24));
  if ((evDate > lastUpdated && diffDays <= 7) || (diffDays >= -14 && diffDays <= 7 && evDate > lastUpdated)) {
    dueOrUpcoming.push({ ...ev, diffDays });
  }
}

if (daysSinceBankUpdate > 7) {
  dueOrUpcoming.push({
    country: "TR/US",
    date: today.toISOString().slice(0, 10),
    title: `Weekly bank deposit & loan rates refresh (${daysSinceBankUpdate} days since last check)`,
    diffDays: 0,
  });
}

// Verify every bank entry has checkedAt and sourceUrl
const allBankEntries = [
  ...(bankData.tr?.deposits32Day || []),
  ...(bankData.tr?.housingLoans || []),
  ...(bankData.tr?.personalLoans || []),
  ...(bankData.us?.hysa || []),
  ...(bankData.us?.mortgages || []),
];
const missingSourceMeta = allBankEntries.filter((b) => !b.checkedAt || !b.sourceUrl).map((b) => b.id);

const summary = {
  checkedAt: today.toISOString(),
  lastUpdated: data.lastUpdated,
  daysSinceUpdate,
  bankLastUpdated: bankData.lastUpdated,
  daysSinceBankUpdate,
  totalBankEntries: allBankEntries.length,
  missingSourceMeta,
  actionNeeded: dueOrUpcoming.length > 0 || daysSinceUpdate > 45 || daysSinceBankUpdate > 7,
  dueOrUpcoming,
};

console.log(JSON.stringify(summary, null, 2));

if (missingSourceMeta.length > 0) {
  console.error("Missing checkedAt/sourceUrl on bank entries:", missingSourceMeta);
  process.exit(1);
}

if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(process.env.GITHUB_OUTPUT, `action_needed=${summary.actionNeeded}\n`);
  if (dueOrUpcoming.length > 0) {
    const titles = dueOrUpcoming.map((e) => `- [${e.country}] ${e.date}: ${e.title}`).join("\\n");
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `events_summary=${titles}\n`);
  }
}
