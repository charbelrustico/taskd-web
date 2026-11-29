import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const FILE_KEY = "tUJSGsCypf6LKVlW9rwcg9";
const OUTPUT_DIR = "public/images";
const API = "https://api.figma.com/v1";

const MANIFEST = [
  { id: "1:23", file: "home/hero.jpg", format: "jpg", scale: 1.5 },
  { id: "19:6", file: "home/action-banner.jpg", format: "jpg", scale: 1.5 },
  { id: "44:37", file: "home/professionals.jpg", format: "jpg", scale: 1.5 },
  { id: "44:43", file: "home/testimonial-marc.jpg", format: "jpg", scale: 2 },
  { id: "44:65", file: "home/testimonial-ella.jpg", format: "jpg", scale: 2 },
  { id: "1:123", file: "home/why-taskd.png", format: "png", scale: 1.5 },
  { id: "1:131", file: "partners/seme-city.png", format: "png", scale: 2 },
  { id: "1:136", file: "partners/google.png", format: "png", scale: 2 },
  { id: "1:137", file: "partners/amazon.png", format: "png", scale: 2 },
  { id: "1:139", file: "partners/mtn.png", format: "png", scale: 2 },
  { id: "1:141", file: "partners/benin.png", format: "png", scale: 2 },
  { id: "711:515", file: "login-illustration.png", format: "png", scale: 2 },
  { id: "517:532", file: "register-illustration.png", format: "png", scale: 2 },
  { id: "161:308", file: "delegate/landing.png", format: "png", scale: 1.5 },
  { id: "163:102", file: "delegate/offer.png", format: "png", scale: 1.5 },
  { id: "172:153", file: "delegate/wizard-task.png", format: "png", scale: 1.5 },
  { id: "172:151", file: "delegate/wizard-skills.png", format: "png", scale: 1.5 },
  { id: "596:339", file: "offers/thumbnail.jpg", format: "jpg", scale: 2 },
  { id: "618:1180", file: "offers/task-backend.jpg", format: "jpg", scale: 2 },
  { id: "610:413", file: "people/candidate-1.jpg", format: "jpg", scale: 2 },
  { id: "I613:530;610:413", file: "people/candidate-2.jpg", format: "jpg", scale: 2 },
  { id: "I613:511;610:413", file: "people/candidate-3.jpg", format: "jpg", scale: 2 },
  { id: "I613:531;610:413", file: "people/candidate-4.jpg", format: "jpg", scale: 2 },
  { id: "I613:568;610:413", file: "people/candidate-5.jpg", format: "jpg", scale: 2 },
  { id: "I613:569;610:413", file: "people/candidate-6.jpg", format: "jpg", scale: 2 },
  { id: "945:729", file: "profile/complete.png", format: "png", scale: 1.5 },
  { id: "735:611", file: "quiz/badge.png", format: "png", scale: 2 },
  { id: "735:612", file: "quiz/wreath.png", format: "png", scale: 2 },
];

const token = process.env.FIGMA_TOKEN;
if (!token) {
  console.error("Variable FIGMA_TOKEN manquante. Exemple : FIGMA_TOKEN=figd_xxx pnpm images");
  process.exit(1);
}

async function requestUrls(ids, format, scale) {
  const query = new URLSearchParams({ ids: ids.join(","), format, scale: String(scale) });
  const response = await fetch(`${API}/images/${FILE_KEY}?${query}`, { headers: { "X-Figma-Token": token } });
  if (!response.ok) throw new Error(`API Figma : ${response.status} ${response.statusText}`);
  const data = await response.json();
  if (data.err) throw new Error(`API Figma : ${data.err}`);
  return data.images ?? {};
}

async function download(url, target) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`téléchargement ${response.status}`);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(await response.arrayBuffer()));
}

const groups = new Map();
for (const entry of MANIFEST) {
  const key = `${entry.format}:${entry.scale}`;
  groups.set(key, [...(groups.get(key) ?? []), entry]);
}

let done = 0;
const failures = [];

for (const [key, entries] of groups) {
  const [format, scale] = key.split(":");
  let urls = {};
  try {
    urls = await requestUrls(entries.map((entry) => entry.id), format, Number(scale));
  } catch (error) {
    failures.push(`${key} : ${error.message}`);
    continue;
  }

  for (const entry of entries) {
    const url = urls[entry.id];
    if (!url) {
      failures.push(`${entry.file} : image introuvable (${entry.id})`);
      continue;
    }
    try {
      await download(url, path.join(OUTPUT_DIR, entry.file));
      done += 1;
      console.log(`ok  ${entry.file}`);
    } catch (error) {
      failures.push(`${entry.file} : ${error.message}`);
    }
  }
}

console.log(`\n${done}/${MANIFEST.length} images téléchargées dans ${OUTPUT_DIR}/`);
if (failures.length > 0) {
  console.error("\nÉchecs :");
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
}
