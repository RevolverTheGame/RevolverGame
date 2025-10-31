import { Player } from '../classes/Player.js';
import { Projectile } from '../classes/Projectile.js';
import { Particle } from '../classes/Particle.js';
import { Enemy } from '../classes/Enemy.js';

import { c, canvas } from '../frontend.js'

export function render(frontEndPlayers, frontEndProjectiles, alpha) {
    c.fillStyle = 'rgba(0, 0, 0, 0.3)'
    c.fillRect(0, 0, canvas.width, canvas.height)

    for (const id in frontEndPlayers) {
        
        const player = frontEndPlayers[id]

        // Defensive sanity checks
        const hasPrev = player.prevPosition &&
            typeof player.prevPosition.x === 'number' &&
            typeof player.prevPosition.y === 'number'

        const hasCurr = player.position &&
            typeof player.position.x === 'number' &&
            typeof player.position.y === 'number'


        let interpX = player.position.x
        let interpY = player.position.y

        if (hasPrev && typeof alpha === 'number' && !isNaN(alpha)) {
            interpX = player.prevPosition.x + (player.position.x - player.prevPosition.x) * alpha
            interpY = player.prevPosition.y + (player.position.y - player.prevPosition.y) * alpha

        } else {
            // fallback — no prevPosition yet, just render at current
            frontEndPlayers[id].prevPosition = { ...player.position }
        }

        // Clamp or sanity check final values
        if (isNaN(interpX) || isNaN(interpY)) {
            console.warn(`NaN detected after interpolation for player ${id}`, { interpX, interpY, alpha })
            interpX = player.position.x
            interpY = player.position.y
        }

        frontEndPlayers[id].draw(interpX, interpY)
    }
    for (const id in frontEndProjectiles) {
        const proj = frontEndProjectiles[id]
        proj.draw()
    }

}