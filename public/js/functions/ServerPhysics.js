import {
  GLOBAL_BULLET_INITIAL_VELOCITY_SCALER, GLOBAL_PLAYER_FRICTION,
  GLOBAL_PLAYER_SPEED_FROM_SHOT, GLOBAL_SPIN_SPEED
} from '../../GlobalConstants.js'


export function ServerPhysicsUpdate(backEndPlayers, backEndProjectiles, dt) {

  for (const id in backEndPlayers) {
    //update player position velocity and time in backend so that player physics cannnot be manipulated then send data to frontend for correction and rendering
    backEndPlayers[id].position.x += backEndPlayers[id].velocity.x * dt
    backEndPlayers[id].position.y += backEndPlayers[id].velocity.y * dt

    backEndPlayers[id].velocity.x *= GLOBAL_PLAYER_FRICTION
    backEndPlayers[id].velocity.y *= GLOBAL_PLAYER_FRICTION

    if (backEndPlayers[id].playerIsSpinning) {
      backEndPlayers[id].rotationAngle += GLOBAL_SPIN_SPEED * dt
      backEndPlayers[id].bulletSize += GLOBAL_SPIN_SPEED * dt
    }

    //PlayerProjectileCollision(backEndProjectiles, backEndPlayers[id])
    for (const idplayer in backEndPlayers) {
      if (backEndPlayers[id].color != backEndPlayers[idplayer].color) {
        Collision(backEndPlayers[id], backEndPlayers[idplayer], dt)
      }
    }
    for (const idproj in backEndProjectiles) {
      Collision(backEndPlayers[id], backEndProjectiles[idproj], dt)
    }
  }



  BulletPhysicsUpdate(backEndProjectiles, dt)

}


function Collision(objA, objB, dt) {
  const relPos = {
    x: objA.position.x - objB.position.x,
    y: objA.position.y - objB.position.y
  }
  const relVel = {
    x: objA.velocity.x - objB.velocity.x,
    y: objA.velocity.y - objB.velocity.y
  }

  const r = objA.radius + objB.radius

  const a = relVel.x * relVel.x + relVel.y * relVel.y
  const b = 2 * (relPos.x * relVel.x + relPos.y * relVel.y)
  const c = relPos.x * relPos.x + relPos.y * relPos.y - r * r

  const discriminant = b * b - 4 * a * c
  if (discriminant < 0 || a === 0) return // no collision

  const sqrtD = Math.sqrt(discriminant)
  const t1 = (-b - sqrtD) / (2 * a)
  const t2 = (-b + sqrtD) / (2 * a)

  // check earliest valid time of impact
  const tHit = (t1 >= 0 && t1 <= dt) ? t1 : (t2 >= 0 && t2 <= dt ? t2 : null)
  if (tHit === null) return // no hit this tick

  // move to impact point
  objA.position.x += objA.velocity.x * tHit
  objA.position.y += objA.velocity.y * tHit
  objB.position.x += objB.velocity.x * tHit
  objB.position.y += objB.velocity.y * tHit

  // simple collision response: bounce apart
  const nx = (objB.position.x - objA.position.x)
  const ny = (objB.position.y - objA.position.y)
  const dist = Math.hypot(nx, ny)
  const normalX = nx / dist
  const normalY = ny / dist

  const relVx = objB.velocity.x - objA.velocity.x
  const relVy = objB.velocity.y - objA.velocity.y
  const velAlongNormal = relVx * normalX + relVy * normalY
  if (velAlongNormal > 0) return

  const massA = objA.radius * objA.radius
  const massB = objB.radius * objB.radius
  const restitution = 1.0
  const impulse = -(1 + restitution) * velAlongNormal / (1 / massA + 1 / massB)

  const impulseX = impulse * normalX
  const impulseY = impulse * normalY

  objA.velocity.x -= impulseX / massA
  objA.velocity.y -= impulseY / massA
  objB.velocity.x += impulseX / massB
  objB.velocity.y += impulseY / massB

  // optional: move them apart slightly to prevent re-collision
  const penetration = r - dist
  const correctionFactor = 0.5 * penetration / dist
  objA.position.x -= correctionFactor * normalX
  objA.position.y -= correctionFactor * normalY
  objB.position.x += correctionFactor * normalX
  objB.position.y += correctionFactor * normalY
}





function BulletPhysicsUpdate(backEndProjectiles, dt) {
  for (const id in backEndProjectiles) {
    if (backEndProjectiles[id].lifeSpanCounter < 0) {
      delete backEndProjectiles[id]
    }
    else {
      backEndProjectiles[id].position.x += backEndProjectiles[id].velocity.x * dt
      backEndProjectiles[id].position.y += backEndProjectiles[id].velocity.y * dt
      backEndProjectiles[id].radius = (Math.pow(backEndProjectiles[id].lifeSpanCounter, (1 / 4)))
      backEndProjectiles[id].lifeSpanCounter -= (1 / 3) * dt * 60;
    }
  }
}