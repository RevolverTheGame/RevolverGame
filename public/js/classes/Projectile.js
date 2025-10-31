import { c } from '../frontend.js'

export class Projectile {
  constructor({ position, velocity, color, id, lifeSpanCounter }) {
    this.position = {
      x: position.x,
      y: position.y
    }
    this.velocity = {
      x: velocity.x,
      y: velocity.y
    }
    this.color = color
    this.lifeSpanCounter = lifeSpanCounter
    this.id = id
  }


  draw() {
    c.beginPath()
    c.arc(this.position.x, this.position.y, Math.pow(this.lifeSpanCounter, (1 / 4)), 0, Math.PI * 2, false)
    c.fillStyle = this.color
    c.fill()
  }

  update() {
    this.position.x += this.velocity.x
    this.position.y += this.velocity.y
    this.lifeSpanCounter -= 1/3
  }
}
