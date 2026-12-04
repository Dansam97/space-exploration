// Scanning and the discovery log: flying close is not enough — a site only
// counts once the scanner finishes, and every find changes the next decision.

import { SHIP_TUNING } from './config.js';
import { sitePosition } from './world.js';

export function createSurvey() {
  return {
    ore: 0,
    data: 0,
    log: [],
    scanning: null, // { siteId, startedAt, endsAt }
    score: 0,
  };
}

export function addLogEntry(survey, text) {
  survey.log.unshift(text);
  if (survey.log.length > 8) survey.log.length = 8;
}

export function startScan(survey, site, ship, nowSeconds) {
  if (survey.scanning) return false;
  if (ship.fuel < SHIP_TUNING.scanFuelCost) return false;
  ship.fuel -= SHIP_TUNING.scanFuelCost;
  survey.scanning = { siteId: site.id, startedAt: nowSeconds, endsAt: nowSeconds + SHIP_TUNING.scanSeconds };
  return true;
}

export function finishScan(survey, site) {
  site.surveyed = true;
  survey.data += site.data;
  survey.ore += site.ore;
  survey.score += site.data + site.ore * 2;
  const reward = site.ore > 0 ? ` +${site.data} DATA, +${site.ore} ORE` : ` +${site.data} DATA`;
  addLogEntry(survey, `SURVEYED ${site.name.toUpperCase()} —${reward}`);
  addLogEntry(survey, `  "${site.blurb}"`);
  survey.scanning = null;
}

export function updateScan(survey, sites, nowSeconds) {
  if (!survey.scanning) return null;
  if (nowSeconds >= survey.scanning.endsAt) {
    const site = sites.find((s) => s.id === survey.scanning.siteId);
    if (site) finishScan(survey, site);
    return site ?? null;
  }
  return null;
}

export function scanProgress(survey, nowSeconds) {
  if (!survey.scanning) return 0;
  const span = survey.scanning.endsAt - survey.scanning.startedAt;
  return Math.min(1, Math.max(0, (nowSeconds - survey.scanning.startedAt) / span));
}

export function scanTarget(survey, sites, ship, timeSeconds) {
  if (!survey.scanning) return null;
  const site = sites.find((s) => s.id === survey.scanning.siteId);
  if (!site) return null;
  return { site, pos: sitePosition(site, timeSeconds) };
}
