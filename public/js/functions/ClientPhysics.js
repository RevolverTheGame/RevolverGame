import { Player } from '../classes/Player.js'

export function ClientPhysics(frontEndPlayers, frontEndProjectiles, dt) {
    for (const id in frontEndPlayers) {
        
        frontEndPlayers[id].position.x += frontEndPlayers[id].velocity.x * dt
        frontEndPlayers[id].position.y += frontEndPlayers[id].velocity.y * dt

        frontEndPlayers[id].velocity.x *= frontEndPlayers[id].playerFriction
        frontEndPlayers[id].velocity.y *= frontEndPlayers[id].playerFriction

        if (frontEndPlayers[id].playerIsSpinning) {
            frontEndPlayers[id].rotationAngle += frontEndPlayers[id].spinSpeed * dt
            frontEndPlayers[id].bulletSize += frontEndPlayers[id].spinSpeed * dt
        }
        for (const idplayer in frontEndPlayers) {
            handleCircleCollisionDiscrete(frontEndPlayers[id], frontEndPlayers[idplayer])
        }
        for (const idproj in frontEndProjectiles) {
            handleCircleCollisionDiscrete(frontEndPlayers[id], frontEndProjectiles[idproj])
        }

    }

    for (const id in frontEndProjectiles) {
        frontEndProjectiles[id].position.x += frontEndProjectiles[id].velocity.x * dt
        frontEndProjectiles[id].position.y += frontEndProjectiles[id].velocity.y * dt
        frontEndProjectiles[id].lifeSpanCounter -= 1 / 3 * dt

    }
}



export function handleCircleCollisionDiscrete(a, b) {
  if (a === b || a.color === b.color) return

  const rx = b.position.x - a.position.x
  const ry = b.position.y - a.position.y
  const distSq = rx * rx + ry * ry
  const radii = a.radius + b.radius
  const radiiSq = radii * radii

  const COLLISION_TOLERANCE = 0.01
  if (distSq >= radiiSq - COLLISION_TOLERANCE || distSq <= 1e-10) return

  const dist = Math.sqrt(distSq)
  if (!Number.isFinite(dist) || dist <= 1e-8) return

  console.log('collision detected')

  const nx = rx / dist
  const ny = ry / dist

  const overlap = radii - dist
  if (overlap <= 0) return

  const aMass = a.radius * a.radius
  const bMass = b.radius * b.radius
  const totalMass = aMass + bMass

  const correctionA = overlap * (bMass / totalMass)
  const correctionB = overlap * (aMass / totalMass)

  a.position.x -= nx * correctionA
  a.position.y -= ny * correctionA
  b.position.x += nx * correctionB
  b.position.y += ny * correctionB

  const rvx = b.velocity.x - a.velocity.x
  const rvy = b.velocity.y - a.velocity.y
  const velAlongNormal = rvx * nx + rvy * ny
  if (velAlongNormal > 0) return

  const restitution = 0.9
  const invMassA = 1 / aMass
  const invMassB = 1 / bMass
  const impulse = -(1 + restitution) * velAlongNormal / (invMassA + invMassB)
  if (!Number.isFinite(impulse)) return

  const impX = impulse * nx
  const impY = impulse * ny

  a.velocity.x -= impX * invMassA
  a.velocity.y -= impY * invMassA
  b.velocity.x += impX * invMassB
  b.velocity.y += impY * invMassB
}
