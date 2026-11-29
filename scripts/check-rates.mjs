import fs from "node:fs";
import path from "node:path";

const ratesPath = path.join(process.cwd(), "src", "data", "rates.json");
const data = JSON.parse(fs.readFileSync(ratesPath, "utf8"));

const today = new Date();
const lastUpdated = new Date(data.lastUpdated);
const daysSinceUpdate = Math.floor((today - lastUpdated) / (1000 * 60 * 60 * 24));

const dueOrUpcoming = [];
for (const ev of data.scheduledEvents || []) {
  const evDate = new Date(ev.date);
  const diffDays = Math.ceil((evDate - today) / (1000 * 60 * 60 * 24));
  // Flag events that occurred after lastUpdated OR occur within the next 7 days
  if ((evDate > lastUpdated && diffDays <= 7) || (diffDays >= -14 && diffDays <= 7 && evDate > lastUpdated)) {
    dueOrUpcoming.push({ ...ev, diffDays });
  }
}

const summary = {
  checkedAt: today.toISOString(),
  lastUpdated: data.lastUpdated,
  daysSinceUpdate,
  actionNeeded: dueOrUpcoming.length > 0 || daysSinceUpdate > 45,
  dueOrUpcoming,
};

console.log(JSON.stringify(summary, null, 2));

if (process.env.GITHUB_OUTPUT) {
  fs.appendFileSync(
    process.env.GITHUB_OUTPUT,
    `action_needed=${summary.actionNeeded}\n`
  );
  if (dueOrUpcoming.length > 0) {
    const titles = dueOrUpcoming.map((e) => `- [${e.country}] ${e.date}: ${e.title}`).join("\\n");
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `events_summary=${titles}\n`);
  }
}
