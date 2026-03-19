import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function setupScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a1a1a);
  scene.fog = new THREE.Fog(0x1a1a1a, 10, 50); // Adds depth

  const camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    1000,
  );
  camera.position.set(-8, 12, 8); // Angled isometric view

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true; // Enable Shadows
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);

  // Mouse / Trackpad controls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.maxPolarAngle = Math.PI / 2 - 0.05; // Prevent going below the floor
  controls.target.set(-4, 0, -6); // Look at the center of the maze

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(10, 15, 5);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  dirLight.shadow.camera.left = -20;
  dirLight.shadow.camera.right = 20;
  dirLight.shadow.camera.top = 20;
  dirLight.shadow.camera.bottom = -20;
  scene.add(dirLight);

  const walls = [];
  const floors = [];

  // Base Floor (receives shadows)
  const baseGeo = new THREE.PlaneGeometry(60, 60);
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x222222,
    roughness: 0.8,
  });
  const baseFloor = new THREE.Mesh(baseGeo, baseMat);
  baseFloor.rotation.x = -Math.PI / 2;
  baseFloor.receiveShadow = true;
  scene.add(baseFloor);
  floors.push(baseFloor);

  // Grid Helper for engineering aesthetic
  const grid = new THREE.GridHelper(60, 60, 0x444444, 0x333333);
  grid.position.y = 0.001;
  scene.add(grid);

  function createColorPatch(x, z, colorHex, width = 4, depth = 4) {
    const geo = new THREE.PlaneGeometry(width, depth);
    const mat = new THREE.MeshStandardMaterial({
      color: colorHex,
      roughness: 0.5,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.02, z);
    mesh.receiveShadow = true;
    scene.add(mesh);
    floors.push(mesh);
  }

  function createWall(x, z, width, depth) {
    const geo = new THREE.BoxGeometry(width, 2, depth);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x555555,
      roughness: 0.7,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, 1, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    walls.push(mesh);
  }

  // Slightly softer colors for aesthetics
  createColorPatch(0, 0, 0x4ade80); // GREEN: Start
  createColorPatch(0, -6, 0x60a5fa); // BLUE: Path
  createColorPatch(0, -10, 0xfacc15); // YELLOW: Pause
  createColorPatch(-6, -12, 0x60a5fa); // BLUE: Path
  createColorPatch(-8, -12, 0xf87171); // RED: End

  createWall(2.5, -6, 1, 17);
  createWall(-2.5, -4, 1, 13);
  createWall(0, -14.5, 6, 1);
  createWall(-6, -14.5, 7, 1);
  createWall(-6, -9.5, 7, 1);
  createWall(-10.5, -12, 1, 6);

  return { scene, camera, renderer, controls, walls, floors };
}
