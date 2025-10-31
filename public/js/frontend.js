import { UpdatePlayers, UpdateProjectiles } from './functions/ClientUpdates.js'
import { render } from './functions/ClientRendering.js'
import { ClientPhysics } from './functions/ClientPhysics.js'


import { FIXED_TIMESTEP } from '../GlobalConstants.js'

import { Player } from './classes/Player.js';
import { Projectile } from './classes/Projectile.js';
import { Particle } from './classes/Particle.js';
import { Enemy } from './classes/Enemy.js';

export const canvas = document.querySelector('canvas')

export const c = canvas.getContext('2d')

const socket = io();

const scoreEl = document.querySelector('#scoreEl')

export const devicePixelRatio = window.devicePixelRatio

canvas.width = window.innerWidth * devicePixelRatio
canvas.height = window.innerHeight * devicePixelRatio

c.scale(devicePixelRatio, devicePixelRatio)

const x = canvas.width / 2
const y = canvas.height / 2

const frontEndPlayers = {}
const frontEndProjectiles = {}

let setSpin = false //when client starts game they will by default not be pressing any key until they do 


let pendingBackendPlayers = null
let pendingBackendProjectiles = null



socket.on('updatePlayers', (backEndPlayers) => {
  pendingBackendPlayers = backEndPlayers
})

socket.on('updateProjectiles', (backEndProjectiles) => {
  pendingBackendProjectiles = backEndProjectiles
})

let accumulator = 0
let lastTime = performance.now()
let animationId

function gameLoop(now) {
  animationId = requestAnimationFrame(gameLoop)

  const delta = (now - lastTime) / 1000 // seconds
  lastTime = now
  accumulator += delta


  while (accumulator >= FIXED_TIMESTEP) {

    if (pendingBackendPlayers) {
      UpdatePlayers(pendingBackendPlayers, frontEndPlayers);
      pendingBackendPlayers = null;
    }

    if (pendingBackendProjectiles) {
      UpdateProjectiles(pendingBackendProjectiles, frontEndProjectiles);
      pendingBackendProjectiles = null;
    }


    // store previous position for interpolation
    for (const id in frontEndPlayers) {
      frontEndPlayers[id].prevPosition = { ...frontEndPlayers[id].position }
    }


    ClientPhysics(frontEndPlayers, frontEndProjectiles, FIXED_TIMESTEP)
    accumulator -= FIXED_TIMESTEP
  }

  const alpha = accumulator / FIXED_TIMESTEP
  render(frontEndPlayers, frontEndProjectiles, alpha)

}

requestAnimationFrame(gameLoop)

window.addEventListener('keydown', () => {
  //check if frontend player exists, if so, setSpin
  setSpin = true
  if (frontEndPlayers[socket.id]) {

    socket.emit('playerInput', setSpin)

  }
})

window.addEventListener('keyup', () => {
  //check if frontend player exists, if so, setSpin
  setSpin = false
  if (frontEndPlayers[socket.id]) {

    socket.emit('playerInput', setSpin)

  }
})

