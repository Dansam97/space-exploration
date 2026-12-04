// Ship physics: thrust, steering, drift, fuel, hull and docking.
// The ship never stops on a dime — thrust is a commitment, drift is the bill.

import { SECTOR, SHIP_TUNING } from './config.js';

export function createShip() {
  return {
    x: 780,
    y: 760,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2, // nose up, away from the waystation
    fuel: 100,
    hull: 100,
    thrusting: false,
    invulnerableUntil: 0,
  };
}

export function steerShip(ship, input, dt) {
  if (input.left) ship.angle -= SHIP_TUNING.turnRate * dt;
  if (input.right) ship.angle += SHIP_TUNING.turnRate * dt;
}

export function thrustShip(ship, dt) {
  if (ship.fuel <= 0) {
    ship.thrusting = false;
    return;
  }
  ship.thrusting = true;
  ship.vx += Math.cos(ship.angle) * SHIP_TUNING.accel * dt;
  ship.vy += Math.sin(ship.angle) * SHIP_TUNING.accel * dt;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP_TUNING.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP_TUNING.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP_TUNING.maxSpeed;
  }
  ship.fuel = Math.max(0, ship.fuel - SHIP_TUNING.thrustFuelPerSec * dt);
}

export function driftShip(ship, dt) {
  const decay = Math.max(0, 1 - SHIP_TUNING.drag * dt);
  ship.vx *= decay;
  ship.vy *= decay;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // The sector edge is a soft wall: bounce back in, never lost off the map.
  if (ship.x < 20) { ship.x = 20; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > SECTOR.width - 20) { ship.x = SECTOR.width - 20; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 20) { ship.y = 20; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > SECTOR.height - 20) { ship.y = SECTOR.height - 20; ship.vy = -Math.abs(ship.vy) * 0.5; }
  ship.thrusting = false;
}

export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}

export function collideAsteroids(ship, asteroids, nowSeconds) {
  if (nowSeconds < ship.invulnerableUntil) return null;
  for (const rock of asteroids) {
    const dx = ship.x - rock.x;
    const dy = ship.y - rock.y;
    const dist = Math.hypot(dx, dy);
    if (dist < rock.radius + SHIP_TUNING.radius) {
      const push = dist === 0 ? 1 : dist;
      ship.vx = (dx / push) * 140;
      ship.vy = (dy / push) * 140;
      ship.hull = Math.max(0, ship.hull - 10);
      ship.invulnerableUntil = nowSeconds + 1;
      return rock;
    }
  }
  return null;
}

export function dockedAtStation(ship, station, timeSeconds) {
  const dx = ship.x - station.x;
  const dy = ship.y - station.y;
  return Math.hypot(dx, dy) < station.radius + 46;
}

export function refuelAndRepair(ship, dt) {
  ship.fuel = Math.min(100, ship.fuel + 26 * dt);
  if (ship.hull < 100) ship.hull = Math.min(100, ship.hull + 6 * dt);
}
