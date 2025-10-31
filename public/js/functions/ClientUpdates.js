//reciever for backend playe position updates

import { Player } from '../classes/Player.js';
import { Projectile } from '../classes/Projectile.js';
import { Particle } from '../classes/Particle.js';
import { Enemy } from '../classes/Enemy.js';

export function UpdatePlayers(backEndPlayers, frontEndPlayers) {
  for (const id in backEndPlayers) {
    const backEndPlayer = backEndPlayers[id];
    if (!backEndPlayer) continue; // skip null/undefined entries

    // --- Validate and sanitize backend data ---
    const bx = Number(backEndPlayer.position?.x);
    const by = Number(backEndPlayer.position?.y);
    const vx = Number(backEndPlayer.velocity?.x);
    const vy = Number(backEndPlayer.velocity?.y);

    // if any are NaN or not finite, skip updating this player entirely
    if (
      !Number.isFinite(bx) ||
      !Number.isFinite(by) ||
      !Number.isFinite(vx) ||
      !Number.isFinite(vy)
    ) {
      console.warn(` Skipping invalid player update for ${id}`, {
        bx,
        by,
        vx,
        vy,
        backEndPlayer
      });
      continue;
    }

    // --- Create new player if missing ---
    if (!frontEndPlayers[id]) {
      frontEndPlayers[id] = new Player({
        position: { x: bx, y: by },
        velocity: { x: vx, y: vy },
        playerFriction: backEndPlayer.playerFriction ?? 1,
        color: backEndPlayer.color ?? 'white',
        rotationAngle: backEndPlayer.rotationAngle ?? 0,
        bulletSize: backEndPlayer.bulletSize ?? 0,
        spinSpeed: backEndPlayer.spinSpeed ?? 0,
        playerSpeed: backEndPlayer.playerSpeed ?? 0,
        bulletDistPlayer: backEndPlayer.bulletDistPlayer ?? 0,
        radius: backEndPlayer.radius ?? 10
      });
      // Ensure prevPosition starts valid
      frontEndPlayers[id].prevPosition = { ...frontEndPlayers[id].position };
      continue;
    }

    const player = frontEndPlayers[id];

    // --- Update position and velocity safely ---
    player.prevPosition = { ...player.position }; // store clean previous pos
    player.position = { x: bx, y: by };
    player.velocity = { x: vx, y: vy };

    // --- Sync other state values safely ---
    player.rotationAngle = Number(backEndPlayer.rotationAngle ?? player.rotationAngle ?? 0);
    player.bulletSize = Number(backEndPlayer.bulletSize ?? player.bulletSize ?? 0);
    player.playerIsSpinning = Boolean(backEndPlayer.playerIsSpinning);

    // --- Validate final state ---
    if (
      !Number.isFinite(player.position.x) ||
      !Number.isFinite(player.position.y)
    ) {
      console.error(` Player ${id} ended with invalid position`, player.position);
      player.position = { x: 0, y: 0 }; // fallback reset
    }
  }

  // --- Remove players that no longer exist on backend ---
  for (const id in frontEndPlayers) {
    if (!backEndPlayers[id]) {
      delete frontEndPlayers[id];
    }
  }
}
//reciever for backend project



export function UpdateProjectiles(backEndProjectiles, frontEndProjectiles) {
  for (const id in backEndProjectiles) {
    const backEndProjectile = backEndProjectiles[id]
    if (!frontEndProjectiles[id]) {
      frontEndProjectiles[id] = new Projectile({
        position: {
          x: backEndProjectile.position.x,
          y: backEndProjectile.position.y
        },
        velocity: {
          x: backEndProjectile.velocity.x,
          y: backEndProjectile.velocity.y
        },
        color: backEndProjectile.color,
        id: backEndProjectile.id,
        lifeSpanCounter: backEndProjectile.lifeSpanCounter
      })
    }
  }

  for (const id in frontEndProjectiles) {
    if (!backEndProjectiles[id]) {
      delete frontEndProjectiles[id]
    }
  }
}