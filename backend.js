import { PlayerCollision } from './public/js/functions/PlayerCollision.js'

import express from 'express'
import { Server } from 'socket.io'
import http from 'http'

//const express = require('express') //nodemon thisfilename.js
const app = express()


//socket.io setup
//const http = require('http');
const server = http.createServer(app);
//const { Server } = require('socket.io');
const io = new Server(server, { pingInterval: 2000, pingTimeout: 5000 });


const port = 3000
const UPDATE_PHYSICS_INTERVAL = 15;
const SEND_CLIENT_UPDATE_INTERVAL = 15;

app.use(express.static('public'))

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html')
})

const backEndPlayers = {}
const backEndProjectiles = {}

//global player speed and spinspeed scaling
const GLOBAL_PLAYER_SPEED = 0.3
const GLOBAL_SPIN_SPEED = 1.5
const GLOBAL_PLAYER_FRICTION = 0.99
const GLOBAL_BULLET_INITIAL_VELOCITY_SCALER = 0.4

//incremented each time we create a projectile so that eachprojectile has a uniqe id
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
    playerSpeed: GLOBAL_PLAYER_SPEED,
    bulletDistPlayer: 30,
    sequenceNumber: 0,
    radius: 10
  }

  io.emit('updatePlayers', backEndPlayers)

  socket.on('disconnect', (reason) => {
    console.log(reason);
    delete backEndPlayers[socket.id]

    io.emit('updatePlayers', backEndPlayers)
  })


  //playerInput backend reciever 
  socket.on('playerInput', ({setSpin , sequenceNumber}) => {
    backEndPlayers[socket.id].sequenceNumber = sequenceNumber

    //check if player is legible to press key then make appropriate backend change based off player input
    if (!backEndPlayers[socket.id].playerIsSpinning && setSpin) {
      backEndPlayers[socket.id].playerIsSpinning = true
      backEndPlayers[socket.id].bulletSize = 0
    }
    else if (backEndPlayers[socket.id].playerIsSpinning && !setSpin) {
      backEndPlayers[socket.id].playerIsSpinning = false
      backEndPlayers[socket.id].velocity.y -= (Math.pow(backEndPlayers[socket.id].bulletSize, (1 / 2))) * GLOBAL_PLAYER_SPEED * Math.sin(backEndPlayers[socket.id].rotationAngle * Math.PI / 180)
      backEndPlayers[socket.id].velocity.x -= (Math.pow(backEndPlayers[socket.id].bulletSize, (1 / 2))) * GLOBAL_PLAYER_SPEED * Math.cos(backEndPlayers[socket.id].rotationAngle * Math.PI / 180)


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

      io.emit('updateProjectiles', backEndProjectiles)
    }


  })


  console.log(backEndPlayers)
})



//process game physics in the backend every 15 ms
setInterval(() => {
  
  for (const id in backEndPlayers) {
    //update player position velocity and time in backend so that player physics cannnot be manipulated then send data to frontend for correction and rendering
    backEndPlayers[id].position.x += backEndPlayers[id].velocity.x
    backEndPlayers[id].position.y += backEndPlayers[id].velocity.y

    backEndPlayers[id].velocity.x *= backEndPlayers[id].playerFriction
    backEndPlayers[id].velocity.y *= backEndPlayers[id].playerFriction

    backEndPlayers[id].calculatedFrames++
  

    if (backEndPlayers[id].playerIsSpinning) {
      backEndPlayers[id].rotationAngle += GLOBAL_SPIN_SPEED
      backEndPlayers[id].bulletSize += GLOBAL_SPIN_SPEED
    }

    for (const idPlayerCollision in backEndPlayers) {
      PlayerCollision(backEndPlayers[id], backEndPlayers[idPlayerCollision])
    }

    for (const idProj in backEndProjectiles) {
      if(Math.sqrt(Math.pow((backEndPlayers[id].position.x - backEndProjectiles[idProj].position.x), 2) + Math.pow((backEndPlayers[id].position.y - backEndProjectiles[idProj].position.y), 2)) 
        <= (backEndProjectiles[idProj].radius + backEndPlayers[id].radius)) {
          backEndPlayers[id] = {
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
            playerSpeed: GLOBAL_PLAYER_SPEED,
            bulletDistPlayer: 30,
            sequenceNumber: 0,
            radius: 10
          }
          delete backEndProjectiles[idProj]
        }
    }

  }

  for (const id in backEndProjectiles) {
    if (backEndProjectiles[id].lifeSpanCounter < 0) {
      delete backEndProjectiles[id]
    }
    else {
      backEndProjectiles[id].position.x += backEndProjectiles[id].velocity.x
      backEndProjectiles[id].position.y += backEndProjectiles[id].velocity.y
      backEndProjectiles[id].radius = (Math.pow(backEndProjectiles[id].lifeSpanCounter, (1 / 4)))
      backEndProjectiles[id].lifeSpanCounter -= (1/3);
    }
  }


}, 15)

setInterval(() => {
  io.emit('updatePlayers', backEndPlayers)
}, 15)

//send current game state to clients, we do this every 15 ms but this may be delayed or some packages missed

server.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
