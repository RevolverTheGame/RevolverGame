import { c } from '../frontend.js'

export class Player {
  constructor({ position, velocity, color, rotationAngle, bulletSize, playerFriction, spinSpeed, playerSpeed, bulletDistPlayer, radius }) {
    //position, velocity and acceleration
    this.position = {
      x: position.x,
      y: position.y
    }
    this.velocity = {
      x: velocity.x,
      y: velocity.y
    } //velocity is pixels per ms
    this.playerFriction = playerFriction //playerfriction is pixels per ms squared


    //radius, player color and bullet dist (constants)
    this.radius = radius
    this.color = color
    this.bulletDistPlayer = bulletDistPlayer
    this.spinSpeed = spinSpeed
    this.playerSpeed = playerSpeed

    //rotationAngle and bulletSize
    this.rotationAngle = rotationAngle
    this.bulletSize = bulletSize

    //player always starts not spinning
    this.playerIsSpinning = false

    //initalizing previous posiion for the first frame interpolation
    this.prevPosition = { ...this.position }
  }

  draw(x, y) {
    //draws player
    c.beginPath()
    c.arc(x, y, this.radius, 0, Math.PI * 2, false)
    c.fillStyle = this.color
    c.fill()


    //draws loaded projectile if the player is spinning
    if (this.playerIsSpinning) {
      c.beginPath()
      c.arc(x + (this.bulletDistPlayer * Math.cos(this.rotationAngle * Math.PI / 180)),
        y + (this.bulletDistPlayer * Math.sin(this.rotationAngle * Math.PI / 180)),
        Math.pow(this.bulletSize, (1 / 4)), 0, Math.PI * 2,
        false)
      c.fillStyle = this.color
      c.fill()
    }
  }
}


