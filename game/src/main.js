// Main loop and game state: title → playing → paused / victory / stranded.
// One frame: read input, step physics and scanning, then draw.

import { SITE_COUNT, VIEW } from './config.js';
import { buildWorld, nearestSiteInRange, sitePosition, surveyedCount } from './world.js';
import { collideAsteroids, createShip, dockedAtStation, driftShip, refuelAndRepair, steerShip, thrustShip } from './ship.js';
import { addLogEntry, createSurvey, startScan, updateScan } from './scan.js';
import { bindInput, consumePresses, createInput, readKeys } from './input.js';
import { createAudio, playDiscovery, playScanTick, playThud, playThrustHum, playVictory } from './audio.js';
import { createCamera, renderGame, renderHullLost, renderPaused, renderStranded, renderTitle, renderVictory, updateCamera } from './render.js';
import { SHIP_TUNING } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const world = buildWorld();
const input = createInput();
const keys = bindInput(input, canvas, (px, py) => ({
  x: state.camera.x + px,
  y: state.camera.y + py,
}));
const audio = createAudio();

const state = {
  mode: 'title', // title | playing | paused | victory | stranded | hull-lost
  camera: createCamera(),
  world,
  ship: createShip(),
  survey: createSurvey(),
  sites: world.sites,
  input,
  timeSeconds: 0,
  strandedTimer: 0,
};

function resetRun() {
  state.ship = createShip();
  state.survey = createSurvey();
  for (const site of state.sites) site.surveyed = false;
  state.timeSeconds = 0;
  state.strandedTimer = 0;
  state.input.navMarker = null;
  state.camera.x = state.ship.x - VIEW.width / 2;
  state.camera.y = state.ship.y - VIEW.height / 2;
  addLogEntry(state.survey, 'LAUNCHED FROM WAYSTATION HALCYON.');
  addLogEntry(state.survey, 'Chart 12 sites. Watch the fuel gauge.');
}

function stepPlaying(dt) {
  const { ship, survey, sites } = state;
  state.timeSeconds += dt;
  readKeys(input, keys);
  const pressed = consumePresses(input);
  if (pressed.pause) {
    state.mode = 'paused';
    return;
  }
  steerShip(ship, input, dt);
  if (input.up) {
    thrustShip(ship, dt);
    playThrustHum(audio, true);
  }
  driftShip(ship, dt);
  updateCamera(state.camera, ship);

  const station = sites.find((s) => s.id === 'waystation');
  if (station && dockedAtStation(ship, station, state.timeSeconds)) {
    refuelAndRepair(ship, dt);
  }

  const rock = collideAsteroids(ship, world.asteroids, state.timeSeconds);
  if (rock) {
    playThud(audio);
    addLogEntry(survey, `HULL STRIKE — asteroid impact, hull ${Math.round(ship.hull)}.`);
    if (ship.hull <= 0) {
      state.mode = 'hull-lost';
      return;
    }
  }

  if (pressed.scan) {
    const target = nearestSiteInRange(sites, ship.x, ship.y, state.timeSeconds, SHIP_TUNING.scanRange);
    if (target) {
      if (startScan(survey, target, ship, state.timeSeconds)) {
        addLogEntry(survey, `SCANNING ${target.name.toUpperCase()}…`);
      }
    } else {
      addLogEntry(survey, 'SCAN: nothing in range. Fly closer.');
    }
  }
  if (survey.scanning) playScanTick(audio, state.timeSeconds);
  const found = updateScan(survey, sites, state.timeSeconds);
  if (found) {
    playDiscovery(audio);
    if (found.kind === 'anomaly') {
      addLogEntry(survey, '  The signal answers back. It knows our name.');
    }
  }

  if (surveyedCount(sites) >= SITE_COUNT) {
    state.mode = 'victory';
    playVictory(audio);
    return;
  }
  if (ship.fuel <= 0 && Math.hypot(ship.vx, ship.vy) < 8) {
    state.strandedTimer += dt;
    if (state.strandedTimer > 4) state.mode = 'stranded';
  } else {
    state.strandedTimer = 0;
  }
}

function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - (frame.last ?? nowMs)) / 1000);
  frame.last = nowMs;
  if (state.mode === 'title') {
    state.timeSeconds += dt;
    readKeys(input, keys);
    const pressed = consumePresses(input);
    if (pressed.enter) {
      resetRun();
      state.mode = 'playing';
    }
    renderTitle(ctx, world, state.timeSeconds);
  } else if (state.mode === 'playing') {
    stepPlaying(dt);
    renderGame(ctx, state, state.timeSeconds);
    if (state.mode === 'victory') renderVictory(ctx, state);
    else if (state.mode === 'stranded') renderStranded(ctx, state);
    else if (state.mode === 'hull-lost') renderHullLost(ctx, state);
  } else if (state.mode === 'paused') {
    readKeys(input, keys);
    const pressed = consumePresses(input);
    if (pressed.pause || pressed.enter) state.mode = 'playing';
    renderGame(ctx, state, state.timeSeconds);
    renderPaused(ctx);
  } else {
    // victory / stranded / hull-lost: hold the end screen, wait for restart.
    readKeys(input, keys);
    const pressed = consumePresses(input);
    if (pressed.enter) {
      resetRun();
      state.mode = 'playing';
    }
    renderGame(ctx, state, state.timeSeconds);
    if (state.mode === 'victory') renderVictory(ctx, state);
    else if (state.mode === 'stranded') renderStranded(ctx, state);
    else renderHullLost(ctx, state);
  }
  requestAnimationFrame(frame);
}

resetRun();
requestAnimationFrame(frame);
