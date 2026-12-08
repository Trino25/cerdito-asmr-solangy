// ============================================================================
// CERDITO ASMR EN LAS NUBES — Motor Principal, Controles 1 Mano y Bloom 60 FPS
// ============================================================================
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { PiggyCharacter } from './character.js';
import { ASMRAudioEngine } from './audio.js';
import {
  WorldManager,
  MENSAJES_SOLANGY,
  CARTA_FINAL_SOLANGY,
  TOTAL_LEVELS,
  getDepthAtY
} from './world.js';

// ----------------------------------------------------------------------------
// Referencias del DOM
// ----------------------------------------------------------------------------
const container = document.getElementById('canvas-container');
const startScreen = document.getElementById('start-screen');
const hud = document.getElementById('hud');
const dragHint = document.getElementById('drag-hint');
const finalModal = document.getElementById('final-modal');

const hudLevel = document.getElementById('hud-level');
const hudProgressFill = document.getElementById('hud-progress-fill');
const hudPigMarker = document.getElementById('hud-pig-marker');
const comboBadge = document.getElementById('combo-badge');
const hudCombo = document.getElementById('hud-combo');
const hudCp = document.getElementById('hud-cp');

const toastEl = document.getElementById('romantic-toast');
const toastTag = document.getElementById('toast-tag');
const toastTitle = document.getElementById('toast-title');
const toastText = document.getElementById('toast-text');

document.getElementById('final-title').textContent = CARTA_FINAL_SOLANGY.title;
document.getElementById('final-letter').textContent = CARTA_FINAL_SOLANGY.body;
document.getElementById('final-signature').textContent = CARTA_FINAL_SOLANGY.signature;

// ----------------------------------------------------------------------------
// Renderizador WebGL Optimizado para 60 FPS en Celulares (Android/iOS/WhatsApp)
// ----------------------------------------------------------------------------
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xffd7e2, 0.014);

const camera = new THREE.PerspectiveCamera(
  54,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
// Regla estricta de rendimiento móvil: máximo pixelRatio 2
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = false; // Sin sombras dinámicas pesadas -> 60 FPS clavados
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// Iluminación ligera y cálida (Hemisphere + Directional + Rim-Light trasero)
const hemiLight = new THREE.HemisphereLight(0xfff5fb, 0xa892ff, 1.08);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfff1e0, 1.15);
dirLight.position.set(10, 22, 16);
scene.add(dirLight);

const rimLight = new THREE.DirectionalLight(0x9cf4ff, 0.62);
rimLight.position.set(-10, 12, -14);
scene.add(rimLight);

// Post-procesado: UnrealBloomPass a MEDIA RESOLUCIÓN (width / 2, height / 2)
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));

const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(Math.floor(window.innerWidth / 2), Math.floor(window.innerHeight / 2)),
  0.38, // strength sutil para resplandor mágico limpio
  0.52, // radius suave
  0.75  // threshold selectivo
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

// Módulos del Juego
const audio = new ASMRAudioEngine();
const world = new WorldManager(scene);
const piggy = new PiggyCharacter(scene);

// ----------------------------------------------------------------------------
// Física del Juego (Salto Automático Fluido + Control Continuo 1 Mano)
// ----------------------------------------------------------------------------
const GRAVITY = -28.0;
const JUMP_NORMAL = 12.8;     // Salto estándar (~2.92 u de altura)
const JUMP_JELLY = 14.9;      // Rebote extra elástico (~3.96 u)
const JUMP_CHECKPOINT = 19.6; // Impulso mágico de trampolín (~6.86 u)
const PLAY_HALF_WIDTH = 4.9;

const state = {
  started: false,
  summitReached: false,
  x: 0,
  y: world.platforms[0].topY + 1.4,
  z: getDepthAtY(world.platforms[0].topY + 1.4),
  velX: 0,
  velY: 0,
  highestLevel: 0,
  lastPlatformLevel: 0,
  combo: 0,
  checkpointsFound: 0,
  respawnLevel: 0,
  respawnX: 0,
  respawnY: world.platforms[0].topY + 1.8,

  // Efectos de cámara
  shakeTrauma: 0,
  dynamicZoom: 0,
  fireworkTimer: 0,
  hintDismissed: false
};

// ----------------------------------------------------------------------------
// Controles Duales (Drag 1 Mano Ultra Responsivo en Móvil + Flechas/A-D en PC)
// ----------------------------------------------------------------------------
const keys = {};
const pointer = {
  active: false,
  id: null,
  lastX: 0,
  targetX: 0,
  usingDrag: false
};

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'KeyM' && state.started) {
    handleMuteToggle();
  }
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

function dismissDragHint() {
  if (!state.hintDismissed && state.started) {
    state.hintDismissed = true;
    dragHint.classList.add('fade-out');
    setTimeout(() => dragHint.classList.add('hidden'), 850);
  }
}

// Control táctil / mouse drag continuo en cualquier parte de la pantalla
renderer.domElement.addEventListener('pointerdown', (e) => {
  if (!state.started) return;
  audio.unlock();
  pointer.active = true;
  pointer.id = e.pointerId;
  pointer.lastX = e.clientX;
  pointer.targetX = state.x;
  pointer.usingDrag = true;
  dismissDragHint();
});

window.addEventListener('pointermove', (e) => {
  if (!pointer.active || e.pointerId !== pointer.id) return;
  const dx = e.clientX - pointer.lastX;
  pointer.lastX = e.clientX;
  // Sensibilidad calibrada al ancho de pantalla para jugar con un solo pulgar
  const sensitivity = 10.6 / Math.max(320, Math.min(620, window.innerWidth));
  pointer.targetX = Math.max(-PLAY_HALF_WIDTH, Math.min(PLAY_HALF_WIDTH, pointer.targetX + dx * sensitivity));
});

function endPointer(e) {
  if (pointer.active && e.pointerId === pointer.id) {
    pointer.active = false;
    pointer.id = null;
  }
}
window.addEventListener('pointerup', endPointer);
window.addEventListener('pointercancel', endPointer);

// ----------------------------------------------------------------------------
// UI, Audio Unlock Multi-Evento y Tarjetas Románticas
// ----------------------------------------------------------------------------
let toastTimer = null;
function showRomanticMessage(msg) {
  toastTag.textContent = msg.tag;
  toastTitle.textContent = msg.title;
  toastText.textContent = msg.text;
  toastEl.classList.remove('hidden');
  requestAnimationFrame(() => toastEl.classList.add('show'));

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('show');
    setTimeout(() => toastEl.classList.add('hidden'), 520);
  }, 6600);
}

const btnMute = document.getElementById('btn-mute');
function handleMuteToggle() {
  const muted = audio.toggleMute();
  btnMute.textContent = muted ? '🔇' : '🔊';
  btnMute.classList.toggle('muted', muted);
}
btnMute.addEventListener('click', handleMuteToggle);

function updateComboUI() {
  if (state.combo >= 2) {
    hudCombo.textContent = `x${state.combo}`;
    comboBadge.classList.remove('hidden');
    comboBadge.classList.remove('pop');
    void comboBadge.offsetWidth;
    comboBadge.classList.add('pop');
  } else {
    comboBadge.classList.add('hidden');
  }
}

function respawnAtCheckpoint() {
  world.restoreCookies(state.respawnLevel);
  state.x = state.respawnX;
  state.y = state.respawnY;
  state.z = getDepthAtY(state.y);
  state.velX = 0;
  state.velY = -1.5;
  state.combo = 0;
  pointer.targetX = state.x;
  updateComboUI();
  audio.playSoftRespawn();
  world.spawnGlowParticles(new THREE.Vector3(state.x, state.y, state.z), 0xffcce8, 16, 3.0, 2.8, 0.28);
}

// Desbloqueo robusto de AudioContext en touchstart / pointerdown / click
const btnStart = document.getElementById('btn-start');
let startingTriggered = false;
function startGame(e) {
  if (e) e.preventDefault();
  audio.unlock();
  if (startingTriggered) return;
  startingTriggered = true;

  audio.playTrampolineBoost(false);
  startScreen.classList.remove('active');
  setTimeout(() => startScreen.classList.add('hidden'), 480);
  hud.classList.remove('hidden');
  dragHint.classList.remove('hidden');
  state.started = true;
}
btnStart.addEventListener('touchstart', startGame, { passive: false });
btnStart.addEventListener('pointerdown', startGame);
btnStart.addEventListener('click', startGame);

document.getElementById('btn-view-sky').addEventListener('click', () => {
  finalModal.classList.remove('active');
  setTimeout(() => finalModal.classList.add('hidden'), 480);
});

document.getElementById('btn-replay').addEventListener('click', () => {
  finalModal.classList.remove('active');
  setTimeout(() => finalModal.classList.add('hidden'), 480);
  world.resetAll();
  state.summitReached = false;
  state.highestLevel = 0;
  state.lastPlatformLevel = 0;
  state.checkpointsFound = 0;
  state.respawnLevel = 0;
  state.respawnX = 0;
  state.respawnY = world.platforms[0].topY + 1.8;
  hudLevel.textContent = `0 / ${TOTAL_LEVELS}`;
  hudCp.textContent = `0/${MENSAJES_SOLANGY.length}`;
  respawnAtCheckpoint();
});

// ----------------------------------------------------------------------------
// Reacción al Aterrizar en cada uno de los 5 Tipos de Plataforma
// ----------------------------------------------------------------------------
function handleLanding(p) {
  const contactPos = new THREE.Vector3(state.x, p.topY + 0.08, p.z);

  // Actualizar combo ASMR si sigue ascendiendo a plataformas nuevas
  if (p.level > state.lastPlatformLevel) {
    state.combo++;
  } else if (p.level < state.lastPlatformLevel) {
    state.combo = 1;
  }
  state.lastPlatformLevel = p.level;
  updateComboUI();

  if (p.level > state.highestLevel) {
    state.highestLevel = p.level;
    hudLevel.textContent = `${state.highestLevel} / ${TOTAL_LEVELS}`;
  }

  // Reacción física + partículas del mundo
  world.onPlatformHit(p, contactPos);

  // Impulso vertical y sonido ASMR específico por material
  if (p.type === 'pillow') {
    state.velY = JUMP_NORMAL;
    piggy.triggerBounce(1.0, state.combo);
    audio.playPillowPoof(state.combo);
  } else if (p.type === 'cookie') {
    state.velY = JUMP_NORMAL;
    piggy.triggerBounce(1.05, state.combo);
    audio.playCookieCrunch(state.combo);
    // Micro-sacudida satisfactoria al romper galleta crocante
    state.shakeTrauma = 0.38;
  } else if (p.type === 'jelly') {
    state.velY = JUMP_JELLY;
    piggy.triggerBounce(1.25, state.combo);
    audio.playJellyBoing(state.combo);
    state.dynamicZoom = Math.max(state.dynamicZoom, 1.4);
  } else if (p.type === 'cloud') {
    state.velY = JUMP_NORMAL;
    piggy.triggerBounce(0.95, state.combo);
    audio.playCreamyThockChime(state.combo);
  } else if (p.type === 'checkpoint') {
    state.velY = JUMP_CHECKPOINT;
    piggy.triggerBounce(1.45, state.combo + 2);
    state.dynamicZoom = 3.2; // Zoom-out cinematográfico con el gran impulso
    state.shakeTrauma = 0.22;

    // Guardar checkpoint
    state.respawnLevel = p.level;
    state.respawnX = p.x;
    state.respawnY = p.topY + 1.4;

    if (!p.activated) {
      p.activated = true;
      state.checkpointsFound++;
      hudCp.textContent = `${state.checkpointsFound}/${MENSAJES_SOLANGY.length}`;
      const msg = MENSAJES_SOLANGY[p.checkpointIndex];
      if (msg) showRomanticMessage(msg);
    }
    audio.playTrampolineBoost(false);
  } else if (p.type === 'summit') {
    state.velY = 8.4; // Pequeños saltitos alegres en el santuario final
    piggy.triggerBounce(0.85, state.combo);

    if (!state.summitReached) {
      state.summitReached = true;
      state.respawnLevel = p.level;
      state.respawnX = p.x;
      state.respawnY = p.topY + 1.5;
      audio.playTrampolineBoost(true);
      world.spawnFirework();
      setTimeout(() => world.spawnFirework(), 350);
      setTimeout(() => world.spawnFirework(), 750);

      setTimeout(() => {
        finalModal.classList.remove('hidden');
        requestAnimationFrame(() => finalModal.classList.add('active'));
      }, 1350);
    } else {
      audio.playCreamyThockChime(state.combo);
    }
  }
}

// ----------------------------------------------------------------------------
// Cámara Suave (Lerp + Zoom-out Dinámico en Impulsos + Micro Screen-Shake)
// ----------------------------------------------------------------------------
const camPos = new THREE.Vector3(0, 4.2, 11.5);
const camLook = new THREE.Vector3(0, 1.5, 0);

function updateCamera(dt, elapsed) {
  if (!state.started) {
    const orbit = Math.sin(elapsed * 0.45) * 2.2;
    const desired = new THREE.Vector3(orbit, 3.8 + Math.sin(elapsed * 0.7) * 0.35, 9.8);
    camPos.lerp(desired, 1 - Math.exp(-3.5 * dt));
    camLook.lerp(new THREE.Vector3(0, 1.5, 0), 1 - Math.exp(-3.5 * dt));
    camera.position.copy(camPos);
    camera.lookAt(camLook);
    return;
  }

  // Relajar zoom-out dinámico suavemente
  const speedZoom = Math.max(0, (state.velY - 11.5) * 0.22);
  const targetZoom = state.summitReached ? 2.4 : Math.max(speedZoom, state.dynamicZoom);
  state.dynamicZoom = Math.max(0, state.dynamicZoom - dt * 2.4);

  // Ajuste automático para pantallas angostas (celulares en vertical)
  const aspect = window.innerWidth / window.innerHeight;
  const portraitExtraDist = aspect < 0.75 ? (0.75 - aspect) * 9.5 : 0;

  const desiredX = state.x * 0.42;
  const desiredY = state.y + (state.summitReached ? 3.2 : 2.35);
  const desiredZ = state.z + 10.6 + portraitExtraDist + targetZoom;

  camPos.lerp(new THREE.Vector3(desiredX, desiredY, desiredZ), 1 - Math.exp(-5.4 * dt));
  camLook.lerp(
    new THREE.Vector3(state.x * 0.25, state.y + (state.summitReached ? 1.8 : 1.0), state.z),
    1 - Math.exp(-6.8 * dt)
  );

  camera.position.copy(camPos);

  // Micro screen-shake al romper galletas
  if (state.shakeTrauma > 0.001) {
    const s = state.shakeTrauma * state.shakeTrauma * 0.38;
    camera.position.x += (Math.random() - 0.5) * s;
    camera.position.y += (Math.random() - 0.5) * s;
    state.shakeTrauma = Math.max(0, state.shakeTrauma - dt * 2.3);
  }

  camera.lookAt(camLook);
}

// ----------------------------------------------------------------------------
// Loop Principal (60 FPS)
// ----------------------------------------------------------------------------
const clock = new THREE.Clock();
let trailTimer = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  let shadowY = null;

  if (state.started) {
    // 1) Control horizontal (PC teclado o Drag continuo 1 mano en móvil)
    let keyDir = 0;
    if (keys['ArrowLeft'] || keys['KeyA']) keyDir -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) keyDir += 1;

    if (keyDir !== 0) {
      pointer.usingDrag = false;
      dismissDragHint();
      const targetVx = keyDir * 8.6;
      state.velX += (targetVx - state.velX) * Math.min(1, 13 * dt);
      state.x += state.velX * dt;
    } else if (pointer.usingDrag) {
      const prevX = state.x;
      state.x += (pointer.targetX - state.x) * Math.min(1, 16 * dt);
      state.velX = (state.x - prevX) / Math.max(0.001, dt);
      if (!pointer.active && Math.abs(state.velX) < 0.08) {
        state.velX = 0;
      }
    } else {
      state.velX *= Math.exp(-9 * dt);
      state.x += state.velX * dt;
    }

    state.x = Math.max(-PLAY_HALF_WIDTH, Math.min(PLAY_HALF_WIDTH, state.x));

    // 2) Gravedad y desplazamiento vertical + profundidad escénica 3D suave
    const prevY = state.y;
    state.velY += GRAVITY * dt;
    state.y += state.velY * dt;
    state.z = getDepthAtY(state.y);

    // 3) Asistencia magnética sutil en bordes al caer (relajante, nunca frustrante)
    if (state.velY < 0) {
      for (let i = 0; i < world.platforms.length; i++) {
        const p = world.platforms[i];
        if (p.broken) continue;
        const dy = state.y - p.topY;
        if (dy > 0.02 && dy < 1.8) {
          const dx = state.x - p.x;
          const halfW = p.width * 0.5;
          if (Math.abs(dx) > halfW * 0.55 && Math.abs(dx) < halfW + 0.92) {
            const pull = -Math.sign(dx) * 3.0 * dt;
            state.x += pull;
            if (pointer.usingDrag && !pointer.active) {
              pointer.targetX = state.x;
            }
          }
        }
      }
    }

    // 4) Colisión con plataformas y proyección de sombra guía
    let bestShadowY = -999;
    for (let i = 0; i < world.platforms.length; i++) {
      const p = world.platforms[i];
      if (p.broken) continue;

      const forgivingHalfW = p.width * 0.5 + 0.36;
      if (Math.abs(state.x - p.x) <= forgivingHalfW) {
        const surfaceY = p.topY + p.springY;
        if (surfaceY <= state.y + 0.2 && surfaceY > bestShadowY) {
          bestShadowY = surfaceY;
        }

        if (state.velY <= 0 && prevY >= surfaceY - 0.42 && state.y <= surfaceY + 0.14) {
          state.y = surfaceY;
          handleLanding(p);
          break;
        }
      }
    }
    shadowY = bestShadowY > -500 ? bestShadowY : null;

    // 5) Caída suave -> Reaparece en el último Checkpoint desbloqueado
    if (state.y < state.respawnY - 12.5) {
      respawnAtCheckpoint();
    }

    // 6) Estela mágica cuando lleva mucho impulso hacia arriba
    if (state.velY > 11.2) {
      trailTimer += dt;
      if (trailTimer > 0.045) {
        trailTimer = 0;
        world.spawnGlowParticles(
          new THREE.Vector3(state.x, state.y + 0.2, state.z),
          state.velY > 15 ? 0xff94d6 : 0x9cf7ff,
          2,
          0.9,
          0.4,
          0.22
        );
      }
    }

    // 7) Fuegos artificiales suaves en el Santuario (Nivel 35)
    if (state.summitReached) {
      state.fireworkTimer += dt;
      if (state.fireworkTimer > 1.25) {
        state.fireworkTimer = 0;
        world.spawnFirework();
      }
    }
  } else {
    // Pequeños rebotitos adorables en la pantalla de inicio
    const baseTop = world.platforms[0].topY;
    const bounceWave = Math.abs(Math.sin(elapsed * 3.1));
    state.y = baseTop + bounceWave * 1.15;
    state.velY = Math.cos(elapsed * 3.1) * 5.0;
    state.z = getDepthAtY(state.y);
    shadowY = baseTop;
  }

  // Actualizar cerdito articulado, cámara y mundo
  piggy.update(dt, elapsed, {
    x: state.x,
    y: state.y,
    z: state.z,
    velX: state.velX,
    velY: state.velY,
    combo: state.combo,
    shadowY
  });

  updateCamera(dt, elapsed);
  const progress = world.update(dt, elapsed, state.y, camera.position, hemiLight, dirLight);

  if (state.started) {
    const pct = Math.max(0, Math.min(100, progress * 100));
    hudProgressFill.style.width = `${pct}%`;
    hudPigMarker.style.left = `${pct}%`;
  }

  composer.render();
}

// ----------------------------------------------------------------------------
// Resize Responsivo (Manteniendo Bloom a media resolución)
// ----------------------------------------------------------------------------
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
  bloomPass.resolution.set(Math.floor(w / 2), Math.floor(h / 2));
});

animate();
