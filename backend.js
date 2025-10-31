import { ServerPhysicsUpdate } from './public/js/functions/ServerPhysics.js'

//global constants imports
import {
  GLOBAL_BULLET_INITIAL_VELOCITY_SCALER, GLOBAL_PLAYER_FRICTION,
  GLOBAL_PLAYER_SPEED_FROM_SHOT, GLOBAL_SPIN_SPEED, FIXED_TIMESTEP
} from './public/GlobalConstants.js'

import express from 'express'
import { Server } from 'socket.io'
import http from 'http'

const app = express()
const server = http.createServer(app);
const io = new Server(server, { pingInterval: 2000, pingTimeout: 5000 });

const currentTimeInMilliseconds = Date.now();

const port = 3000

app.use(express.static('public'))

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html')
})

const backEndPlayers = {}
const backEndProjectiles = {}

const snapshotBuffer = [] //stores {time, positions}

//incremented each time we create a projectile so that eachprojectile has a uniqe id. There can be billions of id's before this might overflow
let projectileId = 0;

io.on('connection', (socket) => {
  console.log('a user connected')
  backEndPlayers[socket.id] = {
    position: {
      x: 500 * Math.random(),
      y: 500 * Math.random()
    },
    color: `hsl(${360 * Math.random()}, 100%, 50%)`,
    rotationAngle: 0,
    bulletSize: 0,
    velocity: {
      x: 0,
      y: 0
    },
    playerIsSpinning: false,
    playerFriction: GLOBAL_PLAYER_FRICTION,
    spinSpeed: GLOBAL_SPIN_SPEED,
    playerSpeed: GLOBAL_PLAYER_SPEED_FROM_SHOT,
    bulletDistPlayer: 30,
    radius: 10
  }

  io.emit('updatePlayers', backEndPlayers)

  socket.on('disconnect', (reason) => {
    console.log(reason);
    delete backEndPlayers[socket.id]

    io.emit('updatePlayers', backEndPlayers)
  })


  //playerInput backend reciever 
  socket.on('playerInput', (setSpin) => { //check if player is legible to press key then make appropriate backend change based off player input 
    if (!backEndPlayers[socket.id].playerIsSpinning && setSpin) {
      backEndPlayers[socket.id].playerIsSpinning = true
      backEndPlayers[socket.id].bulletSize = 0
    } else if (backEndPlayers[socket.id].playerIsSpinning && !setSpin) {
      backEndPlayers[socket.id].playerIsSpinning = false
      backEndPlayers[socket.id].velocity.y -= (Math.pow(backEndPlayers[socket.id].bulletSize, (1 / 2))) * GLOBAL_PLAYER_SPEED_FROM_SHOT * Math.sin(backEndPlayers[socket.id].rotationAngle * Math.PI / 180)
      backEndPlayers[socket.id].velocity.x -= (Math.pow(backEndPlayers[socket.id].bulletSize, (1 / 2))) * GLOBAL_PLAYER_SPEED_FROM_SHOT * Math.cos(backEndPlayers[socket.id].rotationAngle * Math.PI / 180)
      //add projectiles every time we stop spinning 
      backEndProjectiles[projectileId] = {
        position: {
          x: backEndPlayers[socket.id].position.x + (backEndPlayers[socket.id].bulletDistPlayer * Math.cos(backEndPlayers[socket.id].rotationAngle * Math.PI / 180)),
          y: backEndPlayers[socket.id].position.y + (backEndPlayers[socket.id].bulletDistPlayer * Math.sin(backEndPlayers[socket.id].rotationAngle * Math.PI / 180))
        },
        velocity: {
          x: GLOBAL_BULLET_INITIAL_VELOCITY_SCALER * (Math.pow(backEndPlayers[socket.id].bulletSize, (1 / 2)) * Math.cos(backEndPlayers[socket.id].rotationAngle * Math.PI / 180)),
          y: GLOBAL_BULLET_INITIAL_VELOCITY_SCALER * (Math.pow(backEndPlayers[socket.id].bulletSize, (1 / 2)) * Math.sin(backEndPlayers[socket.id].rotationAngle * Math.PI / 180))
        },
        lifeSpanCounter: 0,
        color: backEndPlayers[socket.id].color, 
        playerId: socket.id, 
        radius: (Math.pow(backEndPlayers[socket.id].bulletSize, (1 / 4))), 
        lifeSpanCounter: backEndPlayers[socket.id].bulletSize, 
        projectileId
      } 
      projectileId++ 

    }
  }) 
  console.log(backEndPlayers)
})


//process game physics in the backend every 15 ms
setInterval(() => {

  ServerPhysicsUpdate(backEndPlayers, backEndProjectiles, FIXED_TIMESTEP)

  io.emit('updatePlayers', backEndPlayers) //updates players with server state every 15ms
  io.emit('updateProjectiles', backEndProjectiles)

}, 15)


server.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
