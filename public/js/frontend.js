

const canvas = document.querySelector('canvas')
const c = canvas.getContext('2d')

const socket = io();

const scoreEl = document.querySelector('#scoreEl')

const devicePixelRatio = window.devicePixelRatio || 1

canvas.width = innerWidth * devicePixelRatio
canvas.height = innerHeight * devicePixelRatio

const x = canvas.width / 2
const y = canvas.height / 2

const frontEndPlayers = {}
const frontEndProjectiles = {}


socket.on('updatePlayers', (backEndPlayers) => {
  for (const id in backEndPlayers) {
    const backEndPlayer = backEndPlayers[id]

    if (!frontEndPlayers[id]) {
      frontEndPlayers[id] = new Player({
        position: {
          x: backEndPlayer.position.x,
          y: backEndPlayer.position.y
        },
        velocity: {
          x: backEndPlayer.velocity.x,
          y: backEndPlayer.velocity.y
        },
        playerFriction: backEndPlayer.playerFriction,
        color: backEndPlayer.color,
        rotationAngle: backEndPlayer.rotationAngle,
        bulletSize: backEndPlayer.bulletSize,
        spinSpeed: backEndPlayer.spinSpeed,
        playerSpeed: backEndPlayer.playerSpeed, 
        bulletDistPlayer: backEndPlayer.bulletDistPlayer,
        radius: backEndPlayer.radius
      })
    } else {

      //sync front end postion and velocity up with backend when we call update player
      frontEndPlayers[id].position.x = backEndPlayer.position.x
      frontEndPlayers[id].position.y = backEndPlayer.position.y
      frontEndPlayers[id].velocity.x = backEndPlayer.velocity.x
      frontEndPlayers[id].velocity.y = backEndPlayer.velocity.y

      //sync our rotation angle bullet size and spin state every time we update player
      frontEndPlayers[id].rotationAngle = backEndPlayer.rotationAngle
      frontEndPlayers[id].bulletSize = backEndPlayer.bulletSize
      frontEndPlayers[id].playerIsSpinning = backEndPlayer.playerIsSpinning

      if (id === socket.id) {
        for (let i = backEndPlayer.sequenceNumber; i <= sequenceNumber; i++) {
          frontEndPlayers[id].update()
          console.log("player adjustment")
        }
        sequenceNumber -= backEndPlayer.sequenceNumber
        backEndPlayer.sequenceNumber = 0
        console.log("end player adjustment")
      }
    }
  }


  for (const id in frontEndPlayers) {
    if (!backEndPlayers[id]) {
      delete frontEndPlayers[id]
    }
  }
})



socket.on('updateProjectiles', (backEndProjectiles) => {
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
})



let animationId

function animate() {
  animationId = requestAnimationFrame(animate)
  c.fillStyle = 'rgba(0, 0, 0, 0.3)'
  c.fillRect(0, 0, canvas.width, canvas.height)

  for (const id in frontEndPlayers) {
    const frontEndPlayer = frontEndPlayers[id]
    if (frontEndPlayer.target) {
      frontEndPlayers[id].target.location.x += (frontEndPlayers[id].target.location.x - frontEndPlayers[id].location.x) * 0.5
      frontEndPlayers[id].target.location.y += (frontEndPlayers[id].target.location.y - frontEndPlayers[id].location.y) * 0.5
      console.log("player update")
    }
    frontEndPlayer.draw()
  }

  for (const id in frontEndProjectiles) {
    const frontEndProjectile = frontEndProjectiles[id]
    frontEndProjectile.draw()
  }

}

animate()

let setSpin = false
const playerInputs = []
let sequenceNumber = 0

//moving players based off current client side information about velocities and positions
setInterval(() => {
  if (frontEndPlayers[socket.id]) {

    socket.emit('playerInput', {setSpin , sequenceNumber})
    
  }

  sequenceNumber++
  
  for (const id in frontEndProjectiles) {
    const frontEndProjectile = frontEndProjectiles[id]
    frontEndProjectile.update()
  }

    
  for (const id in frontEndPlayers) {
    const frontEndPlayer = frontEndPlayers[id]
    frontEndPlayer.update()
  }
}, 15)


window.addEventListener('keydown', () => {
  //check if frontend player exists, if so, setSpin
  setSpin = true
})

window.addEventListener('keyup', () => {
  //check if frontend player exists, if so, setSpin
  setSpin = false
})

