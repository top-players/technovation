// Minimal Three.js starter for a browser project with the `three` package installed.
import * as THREE from 'three';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101522);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 1.5, 5);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.style.margin = '0';
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x334466, 2));
const keyLight = new THREE.DirectionalLight(0xffffff, 2);
keyLight.position.set(3, 5, 4);
scene.add(keyLight);

const geometry = new THREE.TorusKnotGeometry(0.9, 0.28, 120, 16);
const material = new THREE.MeshStandardMaterial({
  color: 0x62c6ff,
  metalness: 0.45,
  roughness: 0.25,
});
const knot = new THREE.Mesh(geometry, material);
scene.add(knot);

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', resize);

renderer.setAnimationLoop((time) => {
  knot.rotation.x = time * 0.00025;
  knot.rotation.y = time * 0.0004;
  renderer.render(scene, camera);
});

// If this starter is embedded in a larger app, remove the resize listener,
// stop the animation loop, and dispose geometry/material/renderer on teardown.
