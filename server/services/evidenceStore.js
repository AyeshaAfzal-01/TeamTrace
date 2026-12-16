import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const STORE_FILE = path.resolve(here, '../sync-data.json');
let records = {};
let loaded = false;

async function load() {
  if (loaded) return;
  loaded = true;
  try {
    records = JSON.parse(await fs.readFile(STORE_FILE, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

async function persist() {
  await fs.writeFile(STORE_FILE, JSON.stringify(records, null, 2));
}

export async function getTeamEvidence(teamId) {
  await load();
  return records[teamId] || null;
}

export async function saveTeamEvidence(teamId, evidence) {
  await load();
  records[teamId] = evidence;
  await persist();
  return records[teamId];
}
