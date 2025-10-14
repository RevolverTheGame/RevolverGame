class Player {
  constructor({ position, velocity, color, rotationAngle, bulletSize, playerFriction, spinSpeed, playerSpeed, bulletDistPlayer, radius}) {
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

    this.frontEndCalculatedFrames = 0
    this.frameCalculationAdjustment = 0
  }

  draw() {
    //draws player
    c.beginPath()
    c.arc(this.position.x, this.position.y, this.radius * window.devicePixelRatio, 0, Math.PI * 2, false)
    c.fillStyle = this.color
    c.fill()


    //draws loaded projectile if the player is spinning
    if (this.playerIsSpinning) {
      c.beginPath()
      c.arc(this.position.x + (this.bulletDistPlayer * Math.cos(this.rotationAngle * Math.PI / 180)),
        this.position.y + (this.bulletDistPlayer * Math.sin(this.rotationAngle * Math.PI / 180)),
        Math.pow(this.bulletSize, (1/4)) * window.devicePixelRatio, 0, Math.PI * 2,
        false)
      c.fillStyle = this.color
      c.fill()
    }
  }

  update() {
    //updating position and velocity for client side prediction

    this.position.x += this.velocity.x 
    this.position.y += this.velocity.y

    this.velocity.x *= this.playerFriction
    this.velocity.y *= this.playerFriction

    if (this.playerIsSpinning) {
      this.rotationAngle += this.spinSpeed
      this.bulletSize += this.spinSpeed
    }
  }

  setSpin(spin) {
    this.playerIsSpinning = spin;

    if (spin) {
      this.bulletSize = 0;
    } else {
      this.velocity.y -= Math.sqrt(this.bulletSize) * this.playerSpeed * Math.sin(this.rotationAngle * Math.PI / 180)
      this.velocity.x -= Math.sqrt(this.bulletSize) * this.playerSpeed * Math.cos(this.rotationAngle * Math.PI / 180)
    }
  }
}
