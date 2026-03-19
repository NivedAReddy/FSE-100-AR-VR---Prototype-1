import * as THREE from "three";
import "./style.css";
import { setupScene } from "./sceneSetup.js";
import { EV3Robot } from "./EV3Robot.js";

// Setup environment and add controls destructuring
const { scene, camera, renderer, controls, walls, floors } = setupScene();
const robot = new EV3Robot(scene);
const clock = new THREE.Clock();

// Global execution state
let isRunning = false;

// UI Button Event Listeners
document.getElementById("btn-play").addEventListener("click", () => {
  isRunning = true;
  clock.getDelta(); // Clear accumulated time to prevent a massive jump
});

document.getElementById("btn-pause").addEventListener("click", () => {
  isRunning = false;
});

document.getElementById("btn-reset").addEventListener("click", () => {
  isRunning = false;
  robot.reset();
});

// Animation Loop
function animate() {
  requestAnimationFrame(animate);

  // Always update controls to allow camera movement while paused
  controls.update();

  const delta = clock.getDelta();

  // Only update robot logic if Play has been pressed
  if (isRunning) {
    robot.update(delta, walls, floors);
  }

  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Add glass UI class to controls and legend for styling
document.getElementById("legend").classList.add("ui-panel");
document.getElementById("controls").classList.add("ui-panel");

animate();
