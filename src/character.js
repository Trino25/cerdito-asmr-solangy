// ============================================================================
// CERDITO 3D ARTICULADO Y EXPRESIVO (Animación procedural + Squash & Stretch)
// ============================================================================
import * as THREE from 'three';

export class PiggyCharacter {
  constructor(scene) {
    this.root = new THREE.Group();
    this.tiltGroup = new THREE.Group();
    this.squashGroup = new THREE.Group();

    this.root.add(this.tiltGroup);
    this.tiltGroup.add(this.squashGroup);

    // Materiales brillantes optimizados (clearcoat + emissive suave, 60 FPS en móvil)
    const pinkBodyMat = new THREE.MeshPhysicalMaterial({
      color: 0xffb3d9,
      emissive: 0xff75ba,
      emissiveIntensity: 0.22,
      roughness: 0.24,
      metalness: 0.02,
      clearcoat: 0.85,
      clearcoatRoughness: 0.16
    });

    const snoutMat = new THREE.MeshPhysicalMaterial({
      color: 0xff94c8,
      emissive: 0xff62b0,
      emissiveIntensity: 0.24,
      roughness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12
    });

    const earInnerMat = new THREE.MeshStandardMaterial({
      color: 0xff7db9,
      emissive: 0xff5ca6,
      emissiveIntensity: 0.18,
      roughness: 0.35
    });

    const hoofMat = new THREE.MeshStandardMaterial({
      color: 0x6b3a59,
      roughness: 0.32,
      metalness: 0.08
    });

    const nostrilMat = new THREE.MeshBasicMaterial({ color: 0x612546 });
    const eyeMat = new THREE.MeshPhysicalMaterial({
      color: 0x1d0e2b,
      roughness: 0.08,
      clearcoat: 1.0
    });
    const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xff69b4 });

    // 1) Cuerpo redondeado suave (rosa pastel brillante)
    const bodyGeo = new THREE.SphereGeometry(0.54, 24, 20);
    bodyGeo.scale(1.06, 0.94, 1.12);
    const bodyMesh = new THREE.Mesh(bodyGeo, pinkBodyMat);
    bodyMesh.position.y = 0.58;
    this.squashGroup.add(bodyMesh);

    // Barriguita más clarita para darle volumen adorable
    const bellyGeo = new THREE.SphereGeometry(0.38, 16, 14);
    bellyGeo.scale(1.0, 0.88, 0.65);
    const bellyMesh = new THREE.Mesh(
      bellyGeo,
      new THREE.MeshStandardMaterial({
        color: 0xffd6eb,
        emissive: 0xffa8d4,
        emissiveIntensity: 0.16,
        roughness: 0.35
      })
    );
    bellyMesh.position.set(0, 0.44, 0.32);
    this.squashGroup.add(bellyMesh);

    // 2) Hocico ovalado con dos fosas nasales
    const snoutGroup = new THREE.Group();
    snoutGroup.position.set(0, 0.56, 0.57);

    const snoutGeo = new THREE.CylinderGeometry(0.18, 0.21, 0.18, 18);
    snoutGeo.rotateX(Math.PI / 2);
    snoutGeo.scale(1.28, 0.92, 1.0);
    const snoutMesh = new THREE.Mesh(snoutGeo, snoutMat);
    snoutGroup.add(snoutMesh);

    const nostrilGeo = new THREE.SphereGeometry(0.036, 10, 8);
    nostrilGeo.scale(0.85, 1.3, 0.5);
    const leftNostril = new THREE.Mesh(nostrilGeo, nostrilMat);
    leftNostril.position.set(-0.075, 0.01, 0.09);
    const rightNostril = new THREE.Mesh(nostrilGeo, nostrilMat);
    rightNostril.position.set(0.075, 0.01, 0.09);
    snoutGroup.add(leftNostril, rightNostril);

    this.squashGroup.add(snoutGroup);

    // 3) Ojos expresivos con destellos y pivotes para parpadeo aleatorio
    this.leftEyeGroup = new THREE.Group();
    this.leftEyeGroup.position.set(-0.22, 0.72, 0.49);
    this.rightEyeGroup = new THREE.Group();
    this.rightEyeGroup.position.set(0.22, 0.72, 0.49);

    const eyeGeo = new THREE.SphereGeometry(0.078, 14, 12);
    const glintGeo = new THREE.SphereGeometry(0.025, 8, 8);

    const lEye = new THREE.Mesh(eyeGeo, eyeMat);
    const lGlint = new THREE.Mesh(glintGeo, glintMat);
    lGlint.position.set(0.024, 0.028, 0.064);
    this.leftEyeGroup.add(lEye, lGlint);

    const rEye = new THREE.Mesh(eyeGeo, eyeMat);
    const rGlint = new THREE.Mesh(glintGeo, glintMat);
    rGlint.position.set(0.024, 0.028, 0.064);
    this.rightEyeGroup.add(rEye, rGlint);

    this.squashGroup.add(this.leftEyeGroup, this.rightEyeGroup);

    // Mejillas sonrojadas
    const blushGeo = new THREE.SphereGeometry(0.085, 10, 8);
    blushGeo.scale(1.25, 0.65, 0.35);
    const lBlush = new THREE.Mesh(blushGeo, blushMat);
    lBlush.position.set(-0.35, 0.58, 0.44);
    const rBlush = new THREE.Mesh(blushGeo, blushMat);
    rBlush.position.set(0.35, 0.58, 0.44);
    this.squashGroup.add(lBlush, rBlush);

    // 4) Dos orejas triangulares caídas que aletean con la velocidad vertical
    const earShape = new THREE.Shape();
    earShape.moveTo(0, 0);
    earShape.quadraticCurveTo(0.16, 0.14, 0.25, -0.02);
    earShape.quadraticCurveTo(0.18, -0.22, 0.02, -0.24);
    earShape.quadraticCurveTo(-0.08, -0.14, 0, 0);

    const earGeo = new THREE.ExtrudeGeometry(earShape, {
      depth: 0.055,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.022,
      bevelThickness: 0.022
    });
    earGeo.translate(-0.04, 0.02, -0.028);

    const earInnerGeo = earGeo.clone();
    earInnerGeo.scale(0.66, 0.66, 0.6);

    this.leftEarPivot = new THREE.Group();
    this.leftEarPivot.position.set(-0.34, 0.96, 0.16);
    const leftEarOuter = new THREE.Mesh(earGeo, pinkBodyMat);
    leftEarOuter.scale.x = -1;
    const leftEarIn = new THREE.Mesh(earInnerGeo, earInnerMat);
    leftEarIn.scale.x = -1;
    leftEarIn.position.set(-0.02, -0.02, 0.032);
    this.leftEarPivot.add(leftEarOuter, leftEarIn);

    this.rightEarPivot = new THREE.Group();
    this.rightEarPivot.position.set(0.34, 0.96, 0.16);
    const rightEarOuter = new THREE.Mesh(earGeo, pinkBodyMat);
    const rightEarIn = new THREE.Mesh(earInnerGeo, earInnerMat);
    rightEarIn.position.set(0.02, -0.02, 0.032);
    this.rightEarPivot.add(rightEarOuter, rightEarIn);

    this.squashGroup.add(this.leftEarPivot, this.rightEarPivot);

    // 5) Cuatro patitas articuladas que patalean en el aire al saltar
    const legGeo = new THREE.CylinderGeometry(0.095, 0.082, 0.24, 12);
    const hoofGeo = new THREE.CylinderGeometry(0.085, 0.09, 0.08, 12);
    this.legs = [];

    const legCoords = [
      { x: -0.24, y: 0.24, z: 0.26, phase: 0.0 },
      { x: 0.24,  y: 0.24, z: 0.26, phase: Math.PI },
      { x: -0.25, y: 0.24, z: -0.24, phase: Math.PI * 0.6 },
      { x: 0.25,  y: 0.24, z: -0.24, phase: Math.PI * 1.6 }
    ];

    legCoords.forEach((lc) => {
      const pivot = new THREE.Group();
      pivot.position.set(lc.x, lc.y, lc.z);

      const legMesh = new THREE.Mesh(legGeo, pinkBodyMat);
      legMesh.position.y = -0.1;
      const hoofMesh = new THREE.Mesh(hoofGeo, hoofMat);
      hoofMesh.position.y = -0.22;

      pivot.add(legMesh, hoofMesh);
      this.squashGroup.add(pivot);
      this.legs.push({ pivot, phase: lc.phase });
    });

    // 6) Colita en espiral/rizada que gira feliz al hacer combos
    this.tailPivot = new THREE.Group();
    this.tailPivot.position.set(0, 0.56, -0.58);

    const tailPoints = [];
    for (let i = 0; i <= 22; i++) {
      const t = i / 22;
      const angle = t * Math.PI * 3.2;
      const radius = 0.04 + 0.085 * Math.sin(t * Math.PI * 0.85);
      tailPoints.push(new THREE.Vector3(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius + t * 0.07,
        -t * 0.24
      ));
    }
    const tailCurve = new THREE.CatmullRomCurve3(tailPoints);
    const tailGeo = new THREE.TubeGeometry(tailCurve, 24, 0.032, 8, false);
    const tailMesh = new THREE.Mesh(tailGeo, snoutMat);
    this.tailPivot.add(tailMesh);
    this.squashGroup.add(this.tailPivot);

    // Pequeña coronita / halo sutil luminoso en la cabecita
    this.halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.026, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xffe69c })
    );
    this.halo.rotation.x = Math.PI / 2;
    this.halo.position.set(0, 1.24, 0.04);
    this.squashGroup.add(this.halo);

    // Luz puntual suave que ilumina los bloques debajo del cerdito (cero sombras pesadas)
    this.pointLight = new THREE.PointLight(0xffb5e4, 1.6, 10, 1.6);
    this.pointLight.position.set(0, 0.85, 0.4);
    this.root.add(this.pointLight);

    // Sombra guía suave debajo del cerdito (reemplaza sombras dinámicas costosas)
    this.shadowBlob = new THREE.Mesh(
      new THREE.CircleGeometry(0.52, 20),
      new THREE.MeshBasicMaterial({
        color: 0x1b0b34,
        transparent: true,
        opacity: 0.34,
        depthWrite: false
      })
    );
    this.shadowBlob.rotation.x = -Math.PI / 2;
    scene.add(this.shadowBlob);

    scene.add(this.root);

    // Estado de animaciones procedurales
    this.squashY = 1.0;
    this.squashVel = 0.0;
    this.earFlap = 0.0;
    this.earVel = 0.0;
    this.tailSpinSpeed = 2.0;
    this.tailAngle = 0.0;
    this.tiltZ = 0.0;
    this.yawY = 0.0;

    // Parpadeo aleatorio
    this.blinkTimer = 2.4;
    this.blinkDuration = 0.0;
  }

  /**
   * Dispara la compresión elástica al aterrizar y estiramiento al impulsarse.
   */
  triggerBounce(strength = 1.0, comboCount = 1) {
    // Aplasta brevemente y el resorte lo estira hacia arriba inmediatamente
    this.squashY = Math.max(0.62, 1.0 - 0.34 * Math.min(1.3, strength));
    this.squashVel = 7.6 * Math.min(1.4, strength);
    this.earVel -= 6.5 * strength;

    // La colita gira más feliz con cada combo seguido
    this.tailSpinSpeed = Math.min(22, 4.5 + comboCount * 2.4);
  }

  /**
   * Actualiza todas las articulaciones procedurales a 60 FPS.
   */
  update(dt, elapsed, { x, y, z, velX, velY, combo, shadowY }) {
    this.root.position.set(x, y, z);

    // 1) Resorte de Squash & Stretch (aplasta al caer, estira al subir)
    const airStretch = Math.max(-0.14, Math.min(0.24, velY * 0.015));
    const targetSquashY = 1.0 + airStretch;
    const sqForce = -175 * (this.squashY - targetSquashY) - 13 * this.squashVel;
    this.squashVel += sqForce * dt;
    this.squashY += this.squashVel * dt;
    const clampedY = Math.max(0.58, Math.min(1.48, this.squashY));
    const invXZ = 1 / Math.sqrt(clampedY);
    this.squashGroup.scale.set(invXZ, clampedY, invXZ);

    // 2) Inclinación lateral (roll) y giro expresivo hacia donde se mueve el jugador
    const targetTiltZ = Math.max(-0.34, Math.min(0.34, -velX * 0.042));
    this.tiltZ += (targetTiltZ - this.tiltZ) * Math.min(1, 12 * dt);
    const targetYaw = Math.max(-0.48, Math.min(0.48, velX * 0.065));
    this.yawY += (targetYaw - this.yawY) * Math.min(1, 10 * dt);

    this.tiltGroup.rotation.z = this.tiltZ;
    this.tiltGroup.rotation.y = this.yawY;
    // Ligera inclinación hacia adelante/atrás según velocidad vertical
    this.tiltGroup.rotation.x = Math.max(-0.22, Math.min(0.22, -velY * 0.014));

    // 3) Aleteo dinámico de las dos orejas con la velocidad vertical
    const targetEarAngle = Math.max(-0.55, Math.min(0.75, -velY * 0.045));
    const earForce = -110 * (this.earFlap - targetEarAngle) - 10 * this.earVel;
    this.earVel += earForce * dt;
    this.earFlap += this.earVel * dt;

    this.leftEarPivot.rotation.z = -0.18 - this.earFlap;
    this.rightEarPivot.rotation.z = 0.18 + this.earFlap;
    this.leftEarPivot.rotation.x = Math.sin(elapsed * 4.5) * 0.05;
    this.rightEarPivot.rotation.x = Math.sin(elapsed * 4.5 + 0.5) * 0.05;

    // 4) Pataleo tierno de las 4 patitas en el aire al saltar
    const kickIntensity = Math.min(1.0, Math.abs(velY) / 8.5 + 0.22);
    const kickFreq = 13.0 + Math.min(7, combo * 0.6);
    for (let i = 0; i < this.legs.length; i++) {
      const leg = this.legs[i];
      leg.pivot.rotation.x = Math.sin(elapsed * kickFreq + leg.phase) * 0.52 * kickIntensity;
    }

    // 5) Colita rizada girando feliz con los combos
    const baseSpin = 2.0 + Math.min(10, combo * 1.1);
    this.tailSpinSpeed += (baseSpin - this.tailSpinSpeed) * Math.min(1, 2.5 * dt);
    this.tailAngle += this.tailSpinSpeed * dt;
    this.tailPivot.rotation.z = this.tailAngle;

    // 6) Parpadeo aleatorio natural de los ojos
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0 && this.blinkDuration <= 0) {
      this.blinkDuration = 0.14;
      this.blinkTimer = 2.1 + Math.random() * 3.2;
    }
    let eyeScaleY = 1.0;
    if (this.blinkDuration > 0) {
      this.blinkDuration -= dt;
      const p = Math.max(0, this.blinkDuration / 0.14);
      eyeScaleY = 0.12 + 0.88 * Math.abs(p * 2 - 1);
    }
    this.leftEyeGroup.scale.y = eyeScaleY;
    this.rightEyeGroup.scale.y = eyeScaleY;

    // 7) Halo celestial flotando suavemente
    this.halo.position.y = 1.24 + Math.sin(elapsed * 4.0) * 0.045;
    this.halo.rotation.z = Math.sin(elapsed * 2.2) * 0.08;

    // 8) Sombra guía proyectada sobre la plataforma debajo
    if (shadowY !== null && shadowY > -500) {
      this.shadowBlob.visible = true;
      this.shadowBlob.position.set(x, shadowY + 0.03, z);
      const gap = Math.max(0, y - shadowY);
      const s = Math.max(0.32, 1.0 - gap * 0.11);
      this.shadowBlob.scale.setScalar(s);
      this.shadowBlob.material.opacity = Math.max(0.06, 0.35 - gap * 0.045);
    } else {
      this.shadowBlob.visible = false;
    }
  }
}
