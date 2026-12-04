// World generation: the sector, its stars, planets, fixed sites, asteroid
// belts and the background starfield. Pure data — no drawing, no input.

import { ASTEROID_BELTS, FIXED_SITES, PLANETS, SECTOR, STARS, STARFIELD_SEED } from './config.js';
import { mulberry32, rangeRandom } from './random.js';

export function planetPosition(planet, timeSeconds) {
  const star = STARS[planet.star];
  const angle = planet.angle0 + planet.orbitSpeed * timeSeconds;
  return {
    x: star.x + Math.cos(angle) * planet.orbitRadius,
    y: star.y + Math.sin(angle) * planet.orbitRadius,
  };
}

export function buildWorld() {
  const sites = [];
  for (const planet of PLANETS) {
    sites.push({ ...planet, orbit: true });
  }
  for (const site of FIXED_SITES) {
    sites.push({ ...site, orbit: false });
  }

  const asteroids = [];
  for (const belt of ASTEROID_BELTS) {
    const site = FIXED_SITES.find((s) => s.id === belt.siteId);
    const rng = mulberry32(belt.seed);
    for (let i = 0; i < belt.count; i++) {
      const angle = rng() * Math.PI * 2;
      const dist = rangeRandom(rng, site.radius * 0.25, site.radius);
      asteroids.push({
        x: site.x + Math.cos(angle) * dist,
        y: site.y + Math.sin(angle) * dist,
        radius: rangeRandom(rng, 6, 16),
        spin: rangeRandom(rng, -0.6, 0.6),
        shade: 0.55 + rng() * 0.45,
      });
    }
  }

  const starfield = [];
  const rng = mulberry32(STARFIELD_SEED);
  for (let i = 0; i < 340; i++) {
    starfield.push({
      x: rng() * SECTOR.width,
      y: rng() * SECTOR.height,
      size: rangeRandom(rng, 0.6, 2.2),
      layer: Math.floor(rng() * 3),
      twinkle: rangeRandom(rng, 0, Math.PI * 2),
    });
  }

  return { sites, asteroids, starfield };
}

export function sitePosition(site, timeSeconds) {
  if (site.orbit) return planetPosition(site, timeSeconds);
  return { x: site.x, y: site.y };
}

export function surveyedCount(sites) {
  return sites.filter((site) => site.surveyed).length;
}

export function nearestSiteInRange(sites, x, y, timeSeconds, extraReach) {
  let best = null;
  let bestDist = Infinity;
  for (const site of sites) {
    if (site.surveyed) continue;
    const pos = sitePosition(site, timeSeconds);
    const dist = Math.hypot(pos.x - x, pos.y - y) - site.radius;
    if (dist < extraReach && dist < bestDist) {
      best = site;
      bestDist = dist;
    }
  }
  return best;
}
