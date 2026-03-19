import * as THREE from "three";

export class EV3Robot {
  constructor(scene) {
    this.group = new THREE.Group();

    const bodyGeo = new THREE.BoxGeometry(1.2, 1, 1.8);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xdddddd,
      roughness: 0.4,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.5;
    body.castShadow = true; // Robot casts shadows
    this.group.add(body);

    this.group.position.set(0, 0, 0);
    scene.add(this.group);

    this.frontSensor = new THREE.Raycaster();
    this.rightSensor = new THREE.Raycaster();
    this.colorSensor = new THREE.Raycaster();

    this.speed = 2.0;
    this.reset(); // Initialize state variables
  }

  // New reset function for the UI button
  reset() {
    this.group.position.set(0, 0, 0);
    this.group.rotation.set(0, 0, 0);
    this.state = "DRIVE";
    this.targetRotation = 0;
    this.pauseTimer = 0;
    this.hasPausedOnYellow = false;
  }

  update(deltaTime, walls, floors) {
    if (this.state === "STOP") return;

    const origin = this.group.position.clone();
    origin.y = 0.5;

    const forwardDir = new THREE.Vector3(0, 0, -1)
      .applyQuaternion(this.group.quaternion)
      .normalize();
    const rightDir = new THREE.Vector3(1, 0, 0)
      .applyQuaternion(this.group.quaternion)
      .normalize();
    const downDir = new THREE.Vector3(0, -1, 0);

    this.frontSensor.set(origin, forwardDir);
    this.rightSensor.set(origin, rightDir);
    this.colorSensor.set(origin, downDir);

    const floorHits = this.colorSensor.intersectObjects(floors);
    if (floorHits.length > 0) {
      const floorColor = floorHits[0].object.material.color.getHex();

      // Checking against the new UI aesthetic hex colors
      if (
        floorColor === 0x222222 ||
        floorColor === 0x60a5fa ||
        floorColor === 0x4ade80
      ) {
        this.hasPausedOnYellow = false;
      } else if (floorColor === 0xf87171) {
        // RED
        this.state = "STOP";
        return;
      } else if (floorColor === 0xfacc15 && !this.hasPausedOnYellow) {
        // YELLOW
        this.state = "PAUSE";
        this.pauseTimer = 2.0;
        this.hasPausedOnYellow = true;
      }
    }

    if (this.state === "PAUSE") {
      this.pauseTimer -= deltaTime;
      if (this.pauseTimer <= 0) {
        this.state = "DRIVE";
      }
      return;
    }

    if (this.state === "TURN") {
      const turnSpeed = 5.0 * deltaTime;
      this.group.rotation.y += turnSpeed;

      if (this.group.rotation.y >= this.targetRotation) {
        this.group.rotation.y = this.targetRotation;
        this.state = "DRIVE";
      }
      return;
    }

    if (this.state === "DRIVE") {
      const frontHits = this.frontSensor.intersectObjects(walls);
      if (frontHits.length > 0 && frontHits[0].distance < 1.0) {
        this.state = "TURN";
        this.targetRotation = this.group.rotation.y + Math.PI / 2;
        return;
      }

      const rightHits = this.rightSensor.intersectObjects(walls);
      const targetWallDistance = 1.5;

      if (rightHits.length > 0 && rightHits[0].distance < 4.0) {
        const error = targetWallDistance - rightHits[0].distance;
        const pGain = 1.2;
        this.group.rotation.y += error * pGain * deltaTime;
      }

      this.group.translateZ(-this.speed * deltaTime);
    }
  }
}
