// Rendering: everything the player sees — starfield, stars, planets, the
// ship, the scan pulse, the HUD, the discovery log and the screens.
// The same palette and layout drive the screenshot renders.

import { CONTROLS, GAME_SUBTITLE, GAME_TITLE, PALETTE, SECTOR_NAME, SHIP_NAME, SITE_COUNT, STARS, VIEW } from './config.js';
import { sitePosition, surveyedCount } from './world.js';
import { scanProgress } from './scan.js';
import { shipSpeed } from './ship.js';

export function createCamera() {
  return { x: 0, y: 0 };
}

export function updateCamera(camera, ship) {
  const targetX = ship.x - VIEW.width / 2;
  const targetY = ship.y - VIEW.height / 2;
  camera.x += (targetX - camera.x) * 0.08;
  camera.y += (targetY - camera.y) * 0.08;
  camera.x = Math.max(-80, Math.min(SECTOR.width - VIEW.width + 80, camera.x));
  camera.y = Math.max(-80, Math.min(SECTOR.height - VIEW.height + 80, camera.y));
}

function toScreen(camera, x, y) {
  return { x: x - camera.x, y: y - camera.y };
}

function drawBackground(ctx, camera, world, timeSeconds) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, PALETTE.spaceTop);
  grad.addColorStop(1, PALETTE.spaceBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (const star of world.starfield) {
    const parallax = 0.25 + star.layer * 0.25;
    const sx = star.x - camera.x * parallax;
    const sy = star.y - camera.y * parallax;
    const wrappedX = ((sx % SECTOR.width) + SECTOR.width) % SECTOR.width - 80;
    const wrappedY = ((sy % SECTOR.height) + SECTOR.height) % SECTOR.height - 80;
    const alpha = 0.35 + 0.4 * Math.abs(Math.sin(timeSeconds * 0.8 + star.twinkle));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#dfe9ff';
    ctx.fillRect(wrappedX, wrappedY, star.size, star.size);
  }
  ctx.globalAlpha = 1;
}

function drawStar(ctx, camera, star) {
  const pos = toScreen(camera, star.x, star.y);
  const glow = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, star.radius * 3);
  glow.addColorStop(0, star.glow);
  glow.addColorStop(0.25, star.glow + '55');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, star.radius * 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = star.color;
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, star.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(star.name, pos.x, pos.y + star.radius + 18);
}

function drawPlanet(ctx, camera, site, timeSeconds) {
  const pos = sitePosition(site, timeSeconds);
  const screen = toScreen(camera, pos.x, pos.y);
  if (site.ring) {
    ctx.strokeStyle = 'rgba(220, 200, 140, 0.75)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(screen.x, screen.y, site.radius * 1.9, site.radius * 0.55, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }
  const grad = ctx.createRadialGradient(
    screen.x - site.radius * 0.35, screen.y - site.radius * 0.35, site.radius * 0.1,
    screen.x, screen.y, site.radius,
  );
  grad.addColorStop(0, site.color);
  grad.addColorStop(1, site.dark);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(screen.x, screen.y, site.radius, 0, Math.PI * 2);
  ctx.fill();
  // Surface detail: bands, craters or dunes read the planet as a place.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 3;
  if (site.detail === 'bands') {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(screen.x, screen.y + i * site.radius * 0.32, site.radius * 0.92, site.radius * 0.18, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (site.detail === 'cratered' || site.detail === 'ice') {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    for (const [ox, oy, r] of [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.16], [0.35, -0.35, 0.12]]) {
      ctx.beginPath();
      ctx.arc(screen.x + ox * site.radius, screen.y + oy * site.radius, r * site.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (site.detail === 'ocean') {
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.ellipse(screen.x - site.radius * 0.2, screen.y - site.radius * 0.1, site.radius * 0.5, site.radius * 0.28, -0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (site.detail === 'lava') {
    ctx.strokeStyle = 'rgba(255, 190, 60, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(screen.x - site.radius * 0.6, screen.y + site.radius * 0.2);
    ctx.quadraticCurveTo(screen.x, screen.y - site.radius * 0.3, screen.x + site.radius * 0.6, screen.y + site.radius * 0.35);
    ctx.stroke();
  }
  drawSiteLabel(ctx, screen, site);
}

function drawSiteLabel(ctx, screen, site) {
  ctx.fillStyle = site.surveyed ? PALETTE.ok : PALETTE.hudText;
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const mark = site.surveyed ? '✓ ' : '◇ ';
  ctx.fillText(mark + site.name, screen.x, screen.y + site.radius + 16);
  if (!site.surveyed) {
    ctx.strokeStyle = 'rgba(207, 227, 255, 0.35)';
    ctx.setLineDash([4, 5]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, site.radius + 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawBelt(ctx, camera, site, world) {
  const screen = toScreen(camera, site.x, site.y);
  ctx.strokeStyle = 'rgba(154, 138, 122, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(screen.x, screen.y, site.radius, 0, Math.PI * 2);
  ctx.stroke();
  for (const rock of world.asteroids) {
    const rs = toScreen(camera, rock.x, rock.y);
    if (rs.x < -30 || rs.x > VIEW.width + 30 || rs.y < -30 || rs.y > VIEW.height + 30) continue;
    ctx.fillStyle = `rgba(150, 138, 120, ${rock.shade})`;
    ctx.beginPath();
    ctx.arc(rs.x, rs.y, rock.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  drawSiteLabel(ctx, screen, site);
}

function drawFixedSite(ctx, camera, site, timeSeconds) {
  const screen = toScreen(camera, site.x, site.y);
  if (site.kind === 'station') {
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(screen.x - 22, screen.y - 22, 44, 44);
    ctx.fillStyle = '#1c2a4a';
    ctx.fillRect(screen.x - 22, screen.y - 22, 44, 44);
    ctx.fillStyle = PALETTE.accent;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.accent;
    ctx.beginPath();
    ctx.moveTo(screen.x - 34, screen.y);
    ctx.lineTo(screen.x + 34, screen.y);
    ctx.moveTo(screen.x, screen.y - 34);
    ctx.lineTo(screen.x, screen.y + 34);
    ctx.stroke();
  } else if (site.kind === 'derelict') {
    ctx.save();
    ctx.translate(screen.x, screen.y);
    ctx.rotate(0.5);
    ctx.fillStyle = '#8a7a68';
    ctx.fillRect(-26, -7, 52, 14);
    ctx.fillStyle = '#5a4a3a';
    ctx.fillRect(14, -4, 16, 8);
    ctx.restore();
    ctx.strokeStyle = 'rgba(200, 184, 168, 0.6)';
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, site.radius + 10, 0, Math.PI * 2);
    ctx.stroke();
  } else if (site.kind === 'anomaly') {
    const pulse = 0.5 + 0.5 * Math.sin(timeSeconds * 2.2);
    const glow = ctx.createRadialGradient(screen.x, screen.y, 0, screen.x, screen.y, site.radius * 2.4);
    glow.addColorStop(0, `rgba(201, 138, 255, ${0.35 + pulse * 0.3})`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, site.radius * 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c98aff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(screen.x, screen.y, site.radius * (0.7 + pulse * 0.25), 0, Math.PI * 2);
    ctx.stroke();
  } else if (site.kind === 'outpost') {
    ctx.fillStyle = '#2a4a3a';
    ctx.fillRect(screen.x - 16, screen.y - 10, 32, 20);
    ctx.strokeStyle = PALETTE.ok;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(screen.x, screen.y - 10);
    ctx.lineTo(screen.x + 18, screen.y - 26);
    ctx.moveTo(screen.x, screen.y - 10);
    ctx.lineTo(screen.x - 14, screen.y - 24);
    ctx.stroke();
  }
  drawSiteLabel(ctx, screen, site);
}

function drawShip(ctx, camera, ship, timeSeconds) {
  const screen = toScreen(camera, ship.x, ship.y);
  const blink = timeSeconds < ship.invulnerableUntil && Math.floor(timeSeconds * 12) % 2 === 0;
  if (blink) return;
  ctx.save();
  ctx.translate(screen.x, screen.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const flicker = 14 + Math.random() * 10;
    const flame = ctx.createLinearGradient(-12, 0, -12 - flicker - 14, 0);
    flame.addColorStop(0, '#ffd166');
    flame.addColorStop(1, 'rgba(255, 93, 60, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-12, -5);
    ctx.lineTo(-12 - flicker - 14, 0);
    ctx.lineTo(-12, 5);
    ctx.closePath();
    ctx.fill();
  }
  // Distinctive silhouette: long survey hull, twin sensor booms, dish.
  ctx.fillStyle = '#dfe9f5';
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-6, -9);
  ctx.lineTo(-14, -5);
  ctx.lineTo(-14, 5);
  ctx.lineTo(-6, 9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3d5a8a';
  ctx.fillRect(-2, -3, 10, 6);
  ctx.strokeStyle = '#9ab8e0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -9);
  ctx.lineTo(-20, -16);
  ctx.moveTo(-8, 9);
  ctx.lineTo(-20, 16);
  ctx.stroke();
  ctx.strokeStyle = '#5ee6d8';
  ctx.beginPath();
  ctx.arc(6, 0, 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawScanPulse(ctx, camera, survey, sites, timeSeconds) {
  const target = survey.scanning ? sites.find((s) => s.id === survey.scanning.siteId) : null;
  if (!target) return;
  const pos = sitePosition(target, timeSeconds);
  const screen = toScreen(camera, pos.x, pos.y);
  const progress = scanProgress(survey, timeSeconds);
  const radius = target.radius + 14 + progress * 46;
  ctx.strokeStyle = `rgba(94, 230, 216, ${0.9 - progress * 0.5})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(screen.x, screen.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.accentCyan;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(screen.x, screen.y, target.radius + 22, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.accentCyan;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SCANNING ${target.name.toUpperCase()}… ${Math.round(progress * 100)}%`, screen.x, screen.y - target.radius - 30);
}

function drawNavMarker(ctx, camera, marker) {
  if (!marker) return;
  const screen = toScreen(camera, marker.x, marker.y);
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(screen.x - 10, screen.y);
  ctx.lineTo(screen.x + 10, screen.y);
  ctx.moveTo(screen.x, screen.y - 10);
  ctx.lineTo(screen.x, screen.y + 10);
  ctx.stroke();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('NAV', screen.x, screen.y - 14);
}

function bar(ctx, x, y, width, height, fraction, color, label, valueText) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width * Math.max(0, Math.min(1, fraction)), height);
  ctx.strokeStyle = PALETTE.hudBorder;
  ctx.lineWidth = 1;
  ctx.strokeRect(x, y, width, height);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 6);
  ctx.textAlign = 'right';
  ctx.fillText(valueText, x + width, y - 6);
}

function drawHud(ctx, state, timeSeconds) {
  const { ship, survey, sites } = state;
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.fillRect(0, 0, VIEW.width, 52);
  ctx.strokeStyle = PALETTE.hudBorder;
  ctx.beginPath();
  ctx.moveTo(0, 52);
  ctx.lineTo(VIEW.width, 52);
  ctx.stroke();
  bar(ctx, 16, 26, 180, 12, ship.fuel / 100, ship.fuel < 25 ? PALETTE.danger : PALETTE.accent, 'FUEL', `${Math.round(ship.fuel)}`);
  bar(ctx, 216, 26, 180, 12, ship.hull / 100, ship.hull < 35 ? PALETTE.danger : PALETTE.ok, 'HULL', `${Math.round(ship.hull)}`);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`ORE ${survey.ore}`, 420, 34);
  ctx.fillText(`DATA ${survey.data}`, 520, 34);
  const charted = surveyedCount(sites);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.accent;
  ctx.fillText(`CHART ${charted}/${SITE_COUNT}  ${Math.round((charted / SITE_COUNT) * 100)}%`, VIEW.width - 220, 34);
  const sol = Math.floor(timeSeconds / 60) + 1;
  const clock = `${String(Math.floor(timeSeconds / 60) % 60).padStart(2, '0')}:${String(Math.floor(timeSeconds) % 60).padStart(2, '0')}`;
  ctx.fillStyle = PALETTE.hudDim;
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText(`SOL ${sol}  ${clock}`, VIEW.width - 16, 34);

  // Discovery log, right edge.
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.fillRect(VIEW.width - 340, 64, 324, 168);
  ctx.strokeStyle = PALETTE.hudBorder;
  ctx.strokeRect(VIEW.width - 340, 64, 324, 168);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('DISCOVERY LOG', VIEW.width - 328, 84);
  ctx.fillStyle = PALETTE.logText;
  ctx.font = '12px system-ui, sans-serif';
  const entries = survey.log.slice(0, 6);
  entries.forEach((entry, i) => {
    ctx.fillText(entry.length > 46 ? entry.slice(0, 46) + '…' : entry, VIEW.width - 328, 104 + i * 19);
  });
  if (entries.length === 0) {
    ctx.fillStyle = PALETTE.hudDim;
    ctx.fillText('No discoveries yet. Fly close and press E.', VIEW.width - 328, 104);
  }

  // Minimap, bottom-left.
  const mapW = 190;
  const mapH = 126;
  const mapX = 16;
  const mapY = VIEW.height - mapH - 16;
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.fillRect(mapX, mapY, mapW, mapH);
  ctx.strokeStyle = PALETTE.hudBorder;
  ctx.strokeRect(mapX, mapY, mapW, mapH);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = '700 11px system-ui, sans-serif';
  ctx.fillText(SECTOR_NAME.toUpperCase(), mapX + 6, mapY + 14);
  for (const star of STARS) {
    ctx.fillStyle = star.color;
    ctx.fillRect(mapX + (star.x / SECTOR.width) * mapW - 1, mapY + (star.y / SECTOR.height) * mapH - 1, 3, 3);
  }
  for (const site of sites) {
    const pos = sitePosition(site, timeSeconds);
    ctx.fillStyle = site.surveyed ? PALETTE.ok : '#ff8a8a';
    ctx.beginPath();
    ctx.arc(mapX + (pos.x / SECTOR.width) * mapW, mapY + (pos.y / SECTOR.height) * mapH, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.strokeRect(
    mapX + (state.camera.x / SECTOR.width) * mapW,
    mapY + (state.camera.y / SECTOR.height) * mapH,
    (VIEW.width / SECTOR.width) * mapW,
    (VIEW.height / SECTOR.height) * mapH,
  );
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(mapX + (ship.x / SECTOR.width) * mapW, mapY + (ship.y / SECTOR.height) * mapH, 3, 0, Math.PI * 2);
  ctx.fill();

  // Controls hint, bottom centre.
  ctx.fillStyle = PALETTE.hudDim;
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('W thrust · A/D steer · E scan · Click nav marker · P pause', VIEW.width / 2, VIEW.height - 12);

  // Speed + drift readout, bottom-right.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText(`VEL ${Math.round(shipSpeed(ship))} m/s`, VIEW.width - 16, VIEW.height - 34);
  if (ship.fuel <= 0) {
    ctx.fillStyle = PALETTE.danger;
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText('FUEL EMPTY — DRIFTING', VIEW.width - 16, VIEW.height - 56);
  }
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(4, 7, 18, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = accent;
  ctx.font = '800 54px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW.width / 2, 250);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '18px system-ui, sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, VIEW.width / 2, 300 + i * 30);
  });
}

export function renderTitle(ctx, world, timeSeconds) {
  // Frame the Mirell system behind the title: star and desert world tucked
  // top-left, the title and controls clear of them.
  const camera = { x: 1150, y: 300 };
  drawBackground(ctx, camera, world, timeSeconds);
  for (const star of STARS) drawStar(ctx, camera, star);
  for (const site of world.sites) {
    if (site.kind === 'planet') drawPlanet(ctx, camera, site, timeSeconds);
  }
  ctx.fillStyle = 'rgba(4, 7, 18, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = '800 64px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(GAME_TITLE, VIEW.width / 2, 250);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(GAME_SUBTITLE, VIEW.width / 2, 292);
  ctx.fillStyle = PALETTE.accentCyan;
  ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText('Press ENTER to launch the ' + SHIP_NAME, VIEW.width / 2, 350);
  ctx.fillStyle = PALETTE.hudDim;
  ctx.font = '15px system-ui, sans-serif';
  CONTROLS.forEach(([key, action], i) => {
    ctx.fillText(`${key} — ${action}`, VIEW.width / 2, 400 + i * 24);
  });
  ctx.fillText('Survey all 12 sites to chart the sector. Mind your fuel.', VIEW.width / 2, 400 + CONTROLS.length * 24 + 12);
}

export function renderGame(ctx, state, timeSeconds) {
  const { camera, world, ship, survey, sites } = state;
  drawBackground(ctx, camera, world, timeSeconds);
  for (const star of STARS) drawStar(ctx, camera, star);
  for (const site of sites) {
    if (site.kind === 'belt') drawBelt(ctx, camera, site, world);
    else if (site.kind === 'planet') drawPlanet(ctx, camera, site, timeSeconds);
    else drawFixedSite(ctx, camera, site, timeSeconds);
  }
  drawNavMarker(ctx, camera, state.input.navMarker);
  drawShip(ctx, camera, ship, timeSeconds);
  drawScanPulse(ctx, camera, survey, sites, timeSeconds);
  drawHud(ctx, state, timeSeconds);
}

export function renderPaused(ctx) {
  overlay(ctx, 'PAUSED', ['The Verge waits. Press P to fly on.'], PALETTE.accent);
}

export function renderVictory(ctx, state) {
  overlay(ctx, 'SECTOR CHARTED', [
    `All ${SITE_COUNT} sites surveyed — the Verge is on the map.`,
    `DATA ${state.survey.data} · ORE ${state.survey.ore} · SCORE ${state.survey.score}`,
    `Mission time ${Math.floor(state.timeSeconds / 60)}:${String(Math.floor(state.timeSeconds) % 60).padStart(2, '0')} — press ENTER to survey again.`,
  ], PALETTE.ok);
}

export function renderStranded(ctx, state) {
  overlay(ctx, 'OUT OF FUEL', [
    'The Kestrel drifts dark, her tanks dry and the chart unfinished.',
    `Charted ${surveyedCount(state.sites)}/${SITE_COUNT} sites · SCORE ${state.survey.score}`,
    'Press ENTER to refuel at the waystation and try again.',
  ], PALETTE.danger);
}

export function renderHullLost(ctx, state) {
  overlay(ctx, 'HULL LOST', [
    'The Kestrel came apart among the rocks of the Verge.',
    `Charted ${surveyedCount(state.sites)}/${SITE_COUNT} sites · SCORE ${state.survey.score}`,
    'Press ENTER to launch a fresh hull.',
  ], PALETTE.danger);
}
