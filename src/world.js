// ============================================================================
// ✨ ZONA EDITABLE: MENSAJES ROMÁNTICOS PARA SOLANGY ✨
// Cambia las 5 frases de los Checkpoints y la Carta Final aquí mismo.
// ============================================================================
export const MENSAJES_SOLANGY = [
  {
    tag: '💎 Mensaje 1 de 5',
    title: 'Tu pequeño descanso 💖',
    text: 'Respira suave, Solangy. Hice este cerdito y este cielo solo para sacarte una sonrisa y relajarte un ratito.'
  },
  {
    tag: '🍪 Mensaje 2 de 5',
    title: 'Dulce como tú ✨',
    text: 'Me encanta tu forma de ser, tu risa y lo bonito que se siente cada momento que comparto contigo.'
  },
  {
    tag: '☁️ Mensaje 3 de 5',
    title: 'Entre nubes pastel 🌸',
    text: 'Aunque a veces haya distancia o días pesados, siempre voy a estar aquí cerquita para cuidar de ti.'
  },
  {
    tag: '🌙 Mensaje 4 de 5',
    title: 'Mi estrella favorita 💫',
    text: 'Mira cómo empieza a brillar el cielo nocturno... así iluminas mis días sin siquiera intentarlo.'
  },
  {
    tag: '👑 Mensaje 5 de 5',
    title: '¡Ya casi llegas, mi vida!',
    text: 'Un último impulso entre las estrellas y llegarás al santuario con una carta guardada para ti.'
  }
];

export const CARTA_FINAL_SOLANGY = {
  title: '¡Llegaste a la cima, Solangy! 💖',
  body: `Quería regalarte algo diferente, tierno y hecho desde cero pensando en ti.

Gracias por existir, por tu cariño y por hacer que cada día valga mucho más la pena. Ojalá cada sonido suave, cada galleta crocante y cada estrella de este pequeño universo te recuerden cuánto te quiero.

Cuando necesites desconectarte un momento y sonreír, este cerdito siempre estará aquí esperándote.`,
  signature: 'Con todo mi amor, Ricardo 🐷💖'
};

// ============================================================================
// GENERACIÓN DEL MUNDO 3D, 5 TIPOS DE PLATAFORMAS Y ATMÓSFERA DINÁMICA
// ============================================================================
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const TOTAL_LEVELS = 35;
export const CHECKPOINT_LEVELS = [6, 12, 18, 24, 30];

/**
 * Curva escénica de profundidad 3D suave en función de la altura.
 * Da volumen real y perspectiva 3D al ascenso manteniendo controles de 1 mano sin frustración.
 */
export function getDepthAtY(y) {
  return Math.sin(y * 0.085) * 2.4;
}

export class WorldManager {
  constructor(scene) {
    this.scene = scene;
    this.platforms = [];
    this.particles = [];
    this.crumbs = [];
    this.decorItems = [];
    this.neonLineMats = [];
    this.bgClouds = [];

    this.summitY = 0;
    this.summitHeart = null;
    this.sanctuaryRing = null;

    this._createProceduralTextures();
    this._createSkyDome();
    this._createBackgroundClouds();
    this._createStarfield();
    this._buildLevel();
  }

  // --------------------------------------------------------------------------
  // Texturas ligeras generadas en Canvas 2D (galleta horneada + brillo suave)
  // --------------------------------------------------------------------------
  _createProceduralTextures() {
    // 1) Glow radial para partículas, burbujas y estrellas
    const gCanvas = document.createElement('canvas');
    gCanvas.width = 64;
    gCanvas.height = 64;
    const gCtx = gCanvas.getContext('2d');
    const grad = gCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0.0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,235,250,0.82)');
    grad.addColorStop(0.7, 'rgba(255,190,235,0.22)');
    grad.addColorStop(1.0, 'rgba(255,190,235,0)');
    gCtx.fillStyle = grad;
    gCtx.fillRect(0, 0, 64, 64);
    this.glowTex = new THREE.CanvasTexture(gCanvas);

    // 2) Textura dorada de galleta horneada
    const cCanvas = document.createElement('canvas');
    cCanvas.width = 128;
    cCanvas.height = 128;
    const cCtx = cCanvas.getContext('2d');
    cCtx.fillStyle = '#df9c54';
    cCtx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 160; i++) {
      cCtx.fillStyle = i % 2 === 0 ? 'rgba(180,104,38,0.28)' : 'rgba(255,212,150,0.25)';
      cCtx.beginPath();
      cCtx.arc(Math.random() * 128, Math.random() * 128, 1.5 + Math.random() * 3, 0, Math.PI * 2);
      cCtx.fill();
    }
    this.cookieTex = new THREE.CanvasTexture(cCanvas);

    // 3) Geometría compartida de corazón 3D (para checkpoints y santuario)
    this.smallHeartGeo = this._createHeartGeometry(0.032);
    this.bigHeartGeo = this._createHeartGeometry(0.115);

    // Geometría compartida de migajas 3D
    this.crumbGeo = new THREE.DodecahedronGeometry(0.14, 0);
    this.cookieChunkMat = new THREE.MeshStandardMaterial({
      color: 0xd99248,
      map: this.cookieTex,
      roughness: 0.78
    });
    this.chocoChipMat = new THREE.MeshStandardMaterial({
      color: 0x452214,
      roughness: 0.45
    });
  }

  _createHeartGeometry(scale) {
    const shape = new THREE.Shape();
    shape.moveTo(0, 5);
    shape.bezierCurveTo(0, 5, -5, 11, -11, 5);
    shape.bezierCurveTo(-17, -1, -9, -11, 0, -16);
    shape.bezierCurveTo(9, -11, 17, -1, 11, 5);
    shape.bezierCurveTo(5, 11, 0, 5, 0, 5);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 3.2,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 1.1,
      bevelThickness: 1.1
    });
    geo.center();
    geo.scale(scale, scale, scale);
    return geo;
  }

  // --------------------------------------------------------------------------
  // Transición de Cielo Dinámica (Amanecer Pastel -> Atardecer -> Noche Cósmica)
  // --------------------------------------------------------------------------
  _createSkyDome() {
    this.skyUniforms = {
      uTop: { value: new THREE.Color(0x98d4ff) },
      uMid: { value: new THREE.Color(0xffc9dc) },
      uBottom: { value: new THREE.Color(0xffe8c7) },
      uCosmic: { value: 0.0 },
      uTime: { value: 0.0 }
    };

    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uBottom;
        uniform float uCosmic;
        uniform float uTime;
        varying vec3 vDir;
        void main() {
          float h = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
          vec3 col = mix(uBottom, uMid, smoothstep(0.18, 0.55, h));
          col = mix(col, uTop, smoothstep(0.52, 0.92, h));

          // Nebulosa suave cuando llega al cielo cósmico
          float w = sin(vDir.x * 3.0 + uTime * 0.2) * cos(vDir.z * 2.5 - uTime * 0.15);
          float band = smoothstep(0.28, 0.78, h) * (1.0 - smoothstep(0.78, 1.0, h));
          vec3 neb = mix(vec3(0.78, 0.34, 0.92), vec3(0.26, 0.86, 0.96), w * 0.5 + 0.5);
          col += neb * band * uCosmic * (0.15 + 0.07 * w);

          gl_FragColor = vec4(col, 1.0);
        }
      `
    });

    this.skyDome = new THREE.Mesh(new THREE.SphereGeometry(125, 24, 18), skyMat);
    this.scene.add(this.skyDome);

    this.skyStages = {
      sunrise: {
        top: new THREE.Color(0x8ec8ff),
        mid: new THREE.Color(0xffc9de),
        bottom: new THREE.Color(0xffead0),
        fog: new THREE.Color(0xffd7e2)
      },
      sunset: {
        top: new THREE.Color(0x3a2078),
        mid: new THREE.Color(0x9c4db8),
        bottom: new THREE.Color(0xff8eb8),
        fog: new THREE.Color(0x8444a3)
      },
      cosmic: {
        top: new THREE.Color(0x050314),
        mid: new THREE.Color(0x130b33),
        bottom: new THREE.Color(0x281457),
        fog: new THREE.Color(0x120a2e)
      }
    };
  }

  _createBackgroundClouds() {
    this.bgCloudMat = new THREE.MeshStandardMaterial({
      color: 0xfff3f9,
      emissive: 0xffcce6,
      emissiveIntensity: 0.2,
      roughness: 0.9,
      transparent: true,
      opacity: 0.65
    });
    const sphereGeo = new THREE.SphereGeometry(1, 10, 8);
    for (let i = 0; i < 18; i++) {
      const g = new THREE.Group();
      for (let p = 0; p < 3; p++) {
        const m = new THREE.Mesh(sphereGeo, this.bgCloudMat);
        const s = 1.4 + Math.random() * 1.4;
        m.scale.set(s * 1.3, s * 0.65, s);
        m.position.set((p - 1) * 1.7, Math.random() * 0.4, (Math.random() - 0.5) * 0.8);
        g.add(m);
      }
      g.position.set(
        (Math.random() - 0.5) * 34,
        Math.random() * 58 - 2,
        -10 - Math.random() * 16
      );
      g.userData = { speed: (Math.random() > 0.5 ? 1 : -1) * (0.25 + Math.random() * 0.35) };
      this.scene.add(g);
      this.bgClouds.push(g);
    }
  }

  _createStarfield() {
    const count = 650;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const palette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xffb5e8),
      new THREE.Color(0x9cf7ff),
      new THREE.Color(0xffe7a3)
    ];

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 95;
      pos[i * 3 + 1] = 28 + Math.random() * 115;
      pos[i * 3 + 2] = -8 - Math.random() * 48;
      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
      sizes[i] = 1.5 + Math.random() * 2.6;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    this.starUniforms = {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uTex: { value: this.glowTex }
    };

    const mat = new THREE.ShaderMaterial({
      uniforms: this.starUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
      vertexShader: `
        attribute float aSize;
        attribute float aPhase;
        uniform float uTime;
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          vColor = color;
          vTwinkle = 0.5 + 0.5 * sin(uTime * 2.5 + aPhase);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (240.0 / -mv.z) * (0.8 + 0.35 * vTwinkle);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform sampler2D uTex;
        uniform float uOpacity;
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          vec4 t = texture2D(uTex, gl_PointCoord);
          float a = t.a * uOpacity * vTwinkle;
          if (a < 0.01) discard;
          gl_FragColor = vec4(vColor * 1.25, a);
        }
      `
    });

    this.starField = new THREE.Points(geo, mat);
    this.scene.add(this.starField);
  }

  // --------------------------------------------------------------------------
  // Construcción de las 35 Plataformas Variadas + Base Inicial (0..35)
  // --------------------------------------------------------------------------
  _buildLevel() {
    // Plataforma 0: Almohada amplia de bienvenida
    this._createPlatform({
      level: 0,
      type: 'pillow',
      x: 0,
      y: 0,
      width: 4.4,
      depth: 2.8,
      height: 0.72,
      colorIndex: 0
    });

    let curX = 0;
    let curY = 0;

    // Secuencia cuidadosamente diseñada de los 5 tipos de objetos (35 niveles)
    const pattern = ['pillow', 'cookie', 'jelly', 'cloud', 'pillow', 'cookie', 'jelly'];

    for (let lvl = 1; lvl <= TOTAL_LEVELS; lvl++) {
      const isSummit = lvl === TOTAL_LEVELS;
      const cpIdx = CHECKPOINT_LEVELS.indexOf(lvl);
      const isCheckpoint = cpIdx !== -1;
      const prev = this.platforms[this.platforms.length - 1];

      // Altura calibrada según el impulso del bloque anterior
      let dy = 2.05;
      if (prev.type === 'checkpoint') dy = 4.65;
      else if (prev.type === 'jelly') dy = 2.75;
      else if (isSummit) dy = 2.25;
      curY += dy;

      // Desplazamiento lateral suave y siempre alcanzable
      let nextX = 0;
      if (isSummit) {
        nextX = 0;
      } else if (prev.type === 'checkpoint') {
        // Después de un trampolín romántico, alineación amigable para aterrizar feliz
        nextX = Math.max(-2.4, Math.min(2.4, prev.baseX + (lvl % 2 === 0 ? 1.5 : -1.5)));
      } else {
        const stepX = (lvl % 2 === 1 ? 1 : -1) * (1.7 + ((lvl * 37) % 10) * 0.14);
        nextX = prev.baseX + stepX;
        if (nextX > 3.6) nextX = prev.baseX - 2.2;
        if (nextX < -3.6) nextX = prev.baseX + 2.2;
      }
      curX = nextX;

      let type = pattern[(lvl - 1) % pattern.length];
      if (isSummit) type = 'summit';
      else if (isCheckpoint) type = 'checkpoint';
      else if (prev.type === 'cookie' && type === 'cookie') type = 'pillow';

      let width = 2.75;
      let depth = 2.15;
      let height = 0.68;

      if (type === 'summit') {
        width = 7.4;
        depth = 5.4;
        height = 0.95;
      } else if (type === 'checkpoint') {
        width = 3.35;
        depth = 2.4;
        height = 0.7;
      } else if (type === 'cookie') {
        width = 2.7;
        depth = 2.7;
        height = 0.42;
      } else if (type === 'jelly') {
        width = 2.65;
        depth = 2.25;
        height = 0.74;
      } else if (type === 'cloud') {
        width = 3.05;
        depth = 2.2;
        height = 0.66;
      }

      this._createPlatform({
        level: lvl,
        type,
        x: curX,
        y: curY,
        width,
        depth,
        height,
        checkpointIndex: cpIdx,
        colorIndex: lvl
      });
    }

    this.summitY = curY;
  }

  _createPlatform(cfg) {
    const {
      level, type, x, y, width, depth, height,
      checkpointIndex = -1, colorIndex = 0
    } = cfg;

    const z = getDepthAtY(y);
    const root = new THREE.Group();
    root.position.set(x, y, z);

    const animGroup = new THREE.Group();
    root.add(animGroup);

    let mainMat = null;
    let accentHex = 0xffa6d8;
    let neonMat = null;
    let heartMesh = null;

    if (type === 'pillow') {
      // 1) ALMOHADA ESPONJOSA (Rosa pastel / Lavanda con botón hundido central)
      const isPink = colorIndex % 2 === 0;
      accentHex = isPink ? 0xff9fd5 : 0xc9a8ff;
      mainMat = new THREE.MeshPhysicalMaterial({
        color: isPink ? 0xffb8e0 : 0xd3baff,
        emissive: isPink ? 0xff70bd : 0x9970ff,
        emissiveIntensity: 0.16,
        roughness: 0.42,
        clearcoat: 0.35,
        clearcoatRoughness: 0.4
      });

      const cushionGeo = new RoundedBoxGeometry(width, height, depth, 4, 0.3);
      const cushion = new THREE.Mesh(cushionGeo, mainMat);
      animGroup.add(cushion);

      // Ribete mullido alrededor de la almohada
      const seam = new THREE.Mesh(
        new THREE.TorusGeometry(width * 0.42, 0.045, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })
      );
      seam.rotation.x = Math.PI / 2;
      seam.scale.set(1.05, depth / width, 1);
      animGroup.add(seam);

      // Botón hundido adorable en el centro
      const btnDimple = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.16, 0.09, 14),
        new THREE.MeshStandardMaterial({
          color: isPink ? 0xff7ec4 : 0xa680ff,
          roughness: 0.35
        })
      );
      btnDimple.position.y = height * 0.46;
      animGroup.add(btnDimple);

      neonMat = this._addNeonEdge(animGroup, width * 0.94, height * 0.72, depth * 0.92, accentHex, 0.18);
    } else if (type === 'cookie') {
      // 2) GALLETA CROCANTE (Dorado horneado con chispas de chocolate)
      accentHex = 0xffd28a;
      mainMat = new THREE.MeshStandardMaterial({
        color: 0xe39e52,
        emissive: 0x6e3a12,
        emissiveIntensity: 0.14,
        map: this.cookieTex,
        roughness: 0.74
      });

      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(width * 0.5, width * 0.47, height, 20),
        mainMat
      );
      animGroup.add(disc);

      // Chispas de chocolate incrustadas en la parte superior
      const chipGeo = new THREE.SphereGeometry(0.12, 8, 6);
      chipGeo.scale(1.1, 0.55, 1.1);
      const chipAngles = [0.2, 1.2, 2.3, 3.5, 4.7, 5.6];
      chipAngles.forEach((a, i) => {
        const r = (i % 2 === 0 ? 0.28 : 0.14) * width;
        const chip = new THREE.Mesh(chipGeo, this.chocoChipMat);
        chip.position.set(Math.cos(a) * r, height * 0.48, Math.sin(a) * r);
        animGroup.add(chip);
      });
    } else if (type === 'jelly') {
      // 3) CUBO DE GELATINA TRANSLÚCIDA (Menta / Durazno optimizado 60 FPS)
      const isMint = colorIndex % 2 === 0;
      accentHex = isMint ? 0x7effdf : 0xffbe94;
      mainMat = new THREE.MeshPhysicalMaterial({
        color: isMint ? 0x7cf5d6 : 0xffbe96,
        emissive: isMint ? 0x3ae0b8 : 0xff8a54,
        emissiveIntensity: 0.28,
        transparent: true,
        opacity: 0.76,
        roughness: 0.1,
        metalness: 0.02,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06
      });

      const cube = new THREE.Mesh(new RoundedBoxGeometry(width, height, depth, 4, 0.2), mainMat);
      animGroup.add(cube);

      // Núcleo brillante interior (simula profundidad óptica sin transmission costosa)
      const core = new THREE.Mesh(
        new RoundedBoxGeometry(width * 0.64, height * 0.48, depth * 0.58, 2, 0.1),
        new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.42 })
      );
      animGroup.add(core);

      neonMat = this._addNeonEdge(animGroup, width * 0.96, height * 0.88, depth * 0.94, accentHex, 0.42);
    } else if (type === 'cloud') {
      // 4) NUBE DE ALGODÓN DE AZÚCAR MÓVIL (Flota suavemente de lado a lado)
      const isCottonPink = colorIndex % 2 === 0;
      accentHex = isCottonPink ? 0xffb8e4 : 0xa6f2ff;
      mainMat = new THREE.MeshPhysicalMaterial({
        color: isCottonPink ? 0xffe0f2 : 0xdcf9ff,
        emissive: isCottonPink ? 0xff9ad6 : 0x80e8ff,
        emissiveIntensity: 0.22,
        roughness: 0.52,
        clearcoat: 0.25
      });

      const puffSpecs = [
        { px: -0.95, py: -0.04, pz: 0.0, sx: 0.82, sy: 0.52, sz: 0.85 },
        { px: 0.0,   py: 0.06,  pz: 0.05, sx: 1.08, sy: 0.62, sz: 1.0 },
        { px: 0.95,  py: -0.04, pz: 0.0, sx: 0.82, sy: 0.52, sz: 0.85 },
        { px: -0.45, py: 0.02,  pz: -0.45, sx: 0.72, sy: 0.48, sz: 0.72 },
        { px: 0.45,  py: 0.02,  pz: 0.45, sx: 0.72, sy: 0.48, sz: 0.72 }
      ];
      const puffGeo = new THREE.SphereGeometry(0.75, 14, 12);
      puffSpecs.forEach((ps) => {
        const m = new THREE.Mesh(puffGeo, mainMat);
        m.position.set(ps.px, ps.py, ps.pz);
        m.scale.set(ps.sx, ps.sy, ps.sz);
        animGroup.add(m);
      });
    } else if (type === 'checkpoint') {
      // 5) TRAMPOLÍN DE CRISTAL NEÓN (Checkpoint Romántico para Solangy)
      accentHex = 0xff8ad4;
      mainMat = new THREE.MeshPhysicalMaterial({
        color: 0xffd0ee,
        emissive: 0xff52b8,
        emissiveIntensity: 0.36,
        transparent: true,
        opacity: 0.88,
        roughness: 0.1,
        metalness: 0.15,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05
      });

      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(width * 0.48, width * 0.4, height, 8),
        mainMat
      );
      animGroup.add(pad);

      // Aro neón brillante
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x9cf7ff });
      const outerRing = new THREE.Mesh(new THREE.TorusGeometry(width * 0.5, 0.065, 10, 36), ringMat);
      outerRing.rotation.x = Math.PI / 2;
      outerRing.position.y = height * 0.38;
      animGroup.add(outerRing);

      // Corazón 3D flotante romántico
      heartMesh = new THREE.Mesh(
        this.smallHeartGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0xff62ba,
          emissive: 0xff3aa8,
          emissiveIntensity: 0.75,
          roughness: 0.12,
          clearcoat: 1.0
        })
      );
      heartMesh.position.set(0, height * 0.5 + 1.35, 0);
      animGroup.add(heartMesh);
      this.decorItems.push({ mesh: heartMesh, baseY: heartMesh.position.y, speed: 2.6, amp: 0.22, spin: 1.8 });
    } else if (type === 'summit') {
      // META FINAL (NIVEL 35): Santuario Flotante en las Nubes Cósmicas
      accentHex = 0x9cf6ff;
      mainMat = new THREE.MeshPhysicalMaterial({
        color: 0x261854,
        emissive: 0x6236c4,
        emissiveIntensity: 0.45,
        roughness: 0.16,
        metalness: 0.35,
        clearcoat: 1.0
      });

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(width * 0.5, width * 0.44, height, 32),
        mainMat
      );
      animGroup.add(base);

      // Nubes cósmicas envolviendo el borde del santuario
      const cloudGeo = new THREE.SphereGeometry(0.95, 12, 10);
      const cosmicCloudMat = new THREE.MeshStandardMaterial({
        color: 0xe6d4ff,
        emissive: 0x9c6bff,
        emissiveIntensity: 0.32,
        roughness: 0.65
      });
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const c = new THREE.Mesh(cloudGeo, cosmicCloudMat);
        c.position.set(Math.cos(a) * (width * 0.48), -0.18, Math.sin(a) * (width * 0.4));
        c.scale.set(1.2, 0.55, 1.0);
        animGroup.add(c);
      }

      // Anillos neón
      this.sanctuaryRing = new THREE.Mesh(
        new THREE.TorusGeometry(width * 0.48, 0.08, 12, 48),
        new THREE.MeshBasicMaterial({ color: 0x94f7ff })
      );
      this.sanctuaryRing.rotation.x = Math.PI / 2;
      this.sanctuaryRing.position.y = height * 0.52;
      animGroup.add(this.sanctuaryRing);

      const innerPink = new THREE.Mesh(
        new THREE.TorusGeometry(width * 0.3, 0.05, 10, 40),
        new THREE.MeshBasicMaterial({ color: 0xff8ed6 })
      );
      innerPink.rotation.x = Math.PI / 2;
      innerPink.position.y = height * 0.54;
      animGroup.add(innerPink);

      // Corazón 3D brillante giratorio
      this.summitHeart = new THREE.Mesh(
        this.bigHeartGeo,
        new THREE.MeshPhysicalMaterial({
          color: 0xff62ba,
          emissive: 0xff36a8,
          emissiveIntensity: 0.9,
          roughness: 0.1,
          clearcoat: 1.0
        })
      );
      this.summitHeart.position.set(0, 3.1, 0);
      animGroup.add(this.summitHeart);

      // 6 Estrellas / Cristales flotantes alrededor del corazón
      const octGeo = new THREE.OctahedronGeometry(0.32, 0);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const star = new THREE.Mesh(
          octGeo,
          new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xffe49c : 0x9cf7ff })
        );
        star.position.set(Math.cos(a) * 2.5, 2.2 + (i % 2) * 0.6, Math.sin(a) * 2.2);
        animGroup.add(star);
        this.decorItems.push({ mesh: star, baseY: star.position.y, speed: 2.0 + i * 0.25, amp: 0.28, spin: 1.6 });
      }
    }

    this.scene.add(root);

    this.platforms.push({
      level,
      type,
      baseX: x,
      x,
      y,
      z,
      width,
      depth,
      height,
      topY: y + height * 0.5,
      checkpointIndex,
      activated: false,
      broken: false,
      breakTimer: -1,
      moveSpeed: type === 'cloud' ? (1.15 + (level % 3) * 0.25) : 0,
      moveAmp: type === 'cloud' ? 1.55 : 0,
      movePhase: level * 1.15,
      root,
      animGroup,
      mainMat,
      accentHex,
      heartMesh,
      // Física de resorte y wobble lateral
      springY: 0,
      springVelY: 0,
      wobbleAmp: 0,
      wobbleTime: 0,
      glowPulse: 0
    });
  }

  _addNeonEdge(parent, w, h, d, colorHex, baseOpacity) {
    const mat = new THREE.LineBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: baseOpacity
    });
    const lines = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)),
      mat
    );
    parent.add(lines);
    this.neonLineMats.push({ mat, base: baseOpacity });
    return mat;
  }

  // --------------------------------------------------------------------------
  // Reacciones Físicas y Partículas por Tipo de Plataforma
  // --------------------------------------------------------------------------
  onPlatformHit(p, contactPos) {
    p.glowPulse = 1.0;

    if (p.type === 'pillow') {
      // Hundimiento profundo de almohada + plumitas / polvo de estrellas
      p.springVelY = -6.8;
      this.spawnGlowParticles(contactPos, 0xfff0fa, 12, 2.8, 2.8, 0.28);
      this.spawnGlowParticles(contactPos, p.accentHex, 8, 2.2, 2.2, 0.22);
    } else if (p.type === 'cookie') {
      // Empieza a romperse y desaparece tras 0.4s con lluvia de migajas 3D
      p.springVelY = -4.2;
      p.breakTimer = 0.4;
      this._spawnCookieCrumbs(contactPos);
    } else if (p.type === 'jelly') {
      // Gelatineo lateral intenso (wobble) + burbujas brillantes
      p.springVelY = -5.6;
      p.wobbleAmp = 0.28;
      p.wobbleTime = 0;
      this.spawnGlowParticles(contactPos, p.accentHex, 16, 3.2, 4.4, 0.3);
    } else if (p.type === 'cloud') {
      // Rebote suave de algodón de azúcar
      p.springVelY = -4.4;
      this.spawnGlowParticles(contactPos, p.accentHex, 12, 2.8, 3.0, 0.26);
    } else if (p.type === 'checkpoint') {
      p.springVelY = -6.4;
      this.spawnGlowParticles(contactPos, 0xff8ad4, 24, 4.6, 6.2, 0.34);
      this.spawnGlowParticles(contactPos, 0xffe296, 18, 4.0, 5.4, 0.28);
    } else if (p.type === 'summit') {
      p.springVelY = -3.0;
      this.spawnFirework();
    }
  }

  _spawnCookieCrumbs(origin) {
    for (let i = 0; i < 16; i++) {
      const mat = i % 4 === 0 ? this.chocoChipMat : this.cookieChunkMat;
      const mesh = new THREE.Mesh(this.crumbGeo, mat);
      mesh.position.set(
        origin.x + (Math.random() - 0.5) * 1.6,
        origin.y - 0.05,
        origin.z + (Math.random() - 0.5) * 1.2
      );
      const s = 0.55 + Math.random() * 1.1;
      mesh.scale.set(s, s * 0.65, s);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 5.2,
        1.2 + Math.random() * 3.4,
        (Math.random() - 0.5) * 4.2
      );
      const rotVel = new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10
      );
      this.scene.add(mesh);
      this.crumbs.push({ mesh, vel, rotVel, life: 0.95 + Math.random() * 0.45 });
    }
  }

  spawnGlowParticles(position, colorHex, count = 10, spread = 2.6, upward = 3.2, size = 0.26) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.glowTex,
        color: colorHex,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.copy(position);
      const s = size * (0.65 + Math.random() * 0.8);
      sprite.scale.set(s, s, 1);

      const angle = Math.random() * Math.PI * 2;
      const r = (0.25 + Math.random() * 0.75) * spread;
      const vel = new THREE.Vector3(
        Math.cos(angle) * r,
        upward * (0.35 + Math.random() * 0.85),
        Math.sin(angle) * r
      );
      this.scene.add(sprite);
      const life = 0.5 + Math.random() * 0.5;
      this.particles.push({ sprite, vel, life, maxLife: life, baseScale: s });
    }
  }

  spawnFirework() {
    const summit = this.platforms[this.platforms.length - 1];
    const center = new THREE.Vector3(
      summit.x + (Math.random() - 0.5) * 7.5,
      summit.topY + 3.8 + Math.random() * 3.5,
      summit.z + (Math.random() - 0.5) * 4.5
    );
    const colors = [0xff8ed6, 0x94f7ff, 0xffe294, 0xcba6ff];
    const col = colors[Math.floor(Math.random() * colors.length)];
    this.spawnGlowParticles(center, col, 20, 5.4, 3.8, 0.34);
  }

  /**
   * Restaura galletas rotas (al reaparecer en un checkpoint o volver a jugar).
   */
  restoreCookies(fromLevel = 0) {
    for (let i = 0; i < this.platforms.length; i++) {
      const p = this.platforms[i];
      if (p.type === 'cookie' && p.level >= fromLevel) {
        p.broken = false;
        p.breakTimer = -1;
        p.root.visible = true;
        p.animGroup.scale.set(1, 1, 1);
        p.animGroup.rotation.set(0, 0, 0);
      }
    }
  }

  resetAll() {
    this.restoreCookies(0);
    for (let i = 0; i < this.platforms.length; i++) {
      const p = this.platforms[i];
      p.activated = false;
      p.springY = 0;
      p.springVelY = 0;
      p.wobbleAmp = 0;
    }
  }

  // --------------------------------------------------------------------------
  // Update por Frame (60 FPS)
  // --------------------------------------------------------------------------
  update(dt, elapsed, playerY, cameraPos, hemiLight, dirLight) {
    this.skyDome.position.copy(cameraPos);
    this.skyUniforms.uTime.value = elapsed;
    this.starUniforms.uTime.value = elapsed;

    // 1) Transición de cielo: Amanecer Pastel -> Atardecer -> Noche Cósmica
    const progress = Math.max(0, Math.min(1, playerY / Math.max(1, this.summitY)));

    if (progress < 0.48) {
      const t = progress / 0.48;
      this.skyUniforms.uTop.value.lerpColors(this.skyStages.sunrise.top, this.skyStages.sunset.top, t);
      this.skyUniforms.uMid.value.lerpColors(this.skyStages.sunrise.mid, this.skyStages.sunset.mid, t);
      this.skyUniforms.uBottom.value.lerpColors(this.skyStages.sunrise.bottom, this.skyStages.sunset.bottom, t);
      this.scene.fog.color.lerpColors(this.skyStages.sunrise.fog, this.skyStages.sunset.fog, t);
    } else {
      const t = (progress - 0.48) / 0.52;
      this.skyUniforms.uTop.value.lerpColors(this.skyStages.sunset.top, this.skyStages.cosmic.top, t);
      this.skyUniforms.uMid.value.lerpColors(this.skyStages.sunset.mid, this.skyStages.cosmic.mid, t);
      this.skyUniforms.uBottom.value.lerpColors(this.skyStages.sunset.bottom, this.skyStages.cosmic.bottom, t);
      this.scene.fog.color.lerpColors(this.skyStages.sunset.fog, this.skyStages.cosmic.fog, t);
    }

    const cosmicMix = Math.max(0, Math.min(1, (progress - 0.42) / 0.5));
    this.skyUniforms.uCosmic.value = cosmicMix;
    this.starUniforms.uOpacity.value = Math.max(0, Math.min(1, (progress - 0.34) * 1.65));
    this.bgCloudMat.opacity = Math.max(0.08, 0.65 * (1 - progress * 0.85));

    for (let i = 0; i < this.neonLineMats.length; i++) {
      const n = this.neonLineMats[i];
      n.mat.opacity = Math.min(0.95, n.base + cosmicMix * 0.68);
    }

    if (hemiLight && dirLight) {
      hemiLight.intensity = 1.08 - cosmicMix * 0.28;
      dirLight.intensity = 1.15 - cosmicMix * 0.32;
    }

    // 2) Nubes decorativas de fondo
    for (let i = 0; i < this.bgClouds.length; i++) {
      const bc = this.bgClouds[i];
      bc.position.x += bc.userData.speed * dt;
      if (bc.position.x > 20) bc.position.x = -20;
      if (bc.position.x < -20) bc.position.x = 20;
    }

    // 3) Física de plataformas (nubes móviles, resortes, gelatina wobble, galletas rompiéndose)
    for (let i = 0; i < this.platforms.length; i++) {
      const p = this.platforms[i];

      // Movimiento lateral de nubes de algodón de azúcar
      if (p.type === 'cloud') {
        p.x = p.baseX + Math.sin(elapsed * p.moveSpeed + p.movePhase) * p.moveAmp;
        p.root.position.x = p.x;
      }

      // Resorte vertical amortiguado
      const stiffness = p.type === 'pillow' ? 120 : 185;
      const damping = p.type === 'pillow' ? 9.5 : 13.0;
      const fy = -stiffness * p.springY - damping * p.springVelY;
      p.springVelY += fy * dt;
      p.springY += p.springVelY * dt;
      p.animGroup.position.y = p.springY;

      // Deformación elástica en almohada y gelatina
      if (p.type === 'pillow') {
        const press = Math.max(-0.35, Math.min(0.2, p.springY));
        p.animGroup.scale.set(1 - press * 0.38, 1 + press * 0.72, 1 - press * 0.38);
      } else if (p.type === 'jelly') {
        if (p.wobbleAmp > 0.002) {
          p.wobbleTime += dt * 22;
          p.wobbleAmp *= Math.exp(-3.8 * dt);
          const wx = Math.sin(p.wobbleTime) * p.wobbleAmp;
          const wy = Math.cos(p.wobbleTime) * p.wobbleAmp * 0.85;
          p.animGroup.scale.set(1 + wx, 1 - wy, 1 - wx * 0.5);
          p.animGroup.rotation.z = wx * 0.35;
        } else {
          p.animGroup.scale.set(1, 1, 1);
          p.animGroup.rotation.z = 0;
        }
      }

      // Galleta crocante desintegrándose tras 0.4s
      if (p.type === 'cookie' && p.breakTimer >= 0) {
        p.breakTimer -= dt;
        const ratio = Math.max(0, p.breakTimer / 0.4);
        p.animGroup.scale.setScalar(0.35 + ratio * 0.65);
        p.animGroup.rotation.z = Math.sin(elapsed * 55) * 0.14;
        if (p.breakTimer <= 0) {
          p.broken = true;
          p.root.visible = false;
        }
      }

      // Pulso emisivo suave al aterrizar
      if (p.glowPulse > 0.001) {
        p.glowPulse = Math.max(0, p.glowPulse - dt * 2.4);
        if (p.mainMat && p.mainMat.emissiveIntensity !== undefined) {
          const baseEm = p.type === 'checkpoint' ? 0.36 : (p.type === 'jelly' ? 0.28 : 0.18);
          p.mainMat.emissiveIntensity = baseEm + p.glowPulse * 0.48;
        }
      }
    }

    // 4) Decoraciones flotantes y Corazón 3D del Santuario
    for (let i = 0; i < this.decorItems.length; i++) {
      const d = this.decorItems[i];
      d.mesh.position.y = d.baseY + Math.sin(elapsed * d.speed) * d.amp;
      d.mesh.rotation.y += d.spin * dt;
    }

    if (this.summitHeart) {
      this.summitHeart.rotation.y = elapsed * 0.95;
      this.summitHeart.position.y = 3.1 + Math.sin(elapsed * 2.1) * 0.24;
      const pulse = 1 + Math.sin(elapsed * 3.4) * 0.06;
      this.summitHeart.scale.setScalar(pulse);
    }

    // 5) Partículas brillantes (sprites)
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.scene.remove(pt.sprite);
        pt.sprite.material.dispose();
        this.particles.splice(i, 1);
      } else {
        pt.vel.y -= 5.8 * dt;
        pt.sprite.position.addScaledVector(pt.vel, dt);
        const r = pt.life / pt.maxLife;
        pt.sprite.material.opacity = r;
        const s = pt.baseScale * (0.4 + 0.6 * r);
        pt.sprite.scale.set(s, s, 1);
      }
    }

    // 6) Migajas 3D de galleta
    for (let i = this.crumbs.length - 1; i >= 0; i--) {
      const cr = this.crumbs[i];
      cr.life -= dt;
      if (cr.life <= 0) {
        this.scene.remove(cr.mesh);
        this.crumbs.splice(i, 1);
      } else {
        cr.vel.y -= 16.5 * dt;
        cr.mesh.position.addScaledVector(cr.vel, dt);
        cr.mesh.rotation.x += cr.rotVel.x * dt;
        cr.mesh.rotation.y += cr.rotVel.y * dt;
        cr.mesh.rotation.z += cr.rotVel.z * dt;
        if (cr.life < 0.3) {
          cr.mesh.scale.multiplyScalar(0.92);
        }
      }
    }

    return progress;
  }
}
