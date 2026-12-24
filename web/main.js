import * as THREE from "three";
import { gsap } from "gsap";

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xeef3ff);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
camera.position.set(0, 2.2, 7);
camera.lookAt(0, 0.8, 0);

scene.add(new THREE.HemisphereLight(0xffffff, 0x8899bb, 1.2));
const key = new THREE.DirectionalLight(0xffffff, 2.5);
key.position.set(4, 6, 3); key.castShadow = true;
scene.add(key);

const floor = new THREE.Mesh(new THREE.CircleGeometry(8, 64), new THREE.MeshStandardMaterial({ color: 0xd9e2f5 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
scene.add(floor);

// Toy character: red body + head + ears (no tail)
const toy = new THREE.Group();
const red = new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.35 });
const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.6, 0.7, 8, 24), red); body.position.y = 0.95;
const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 24), red); head.position.y = 2.0;
const earL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16), red); earL.position.set(-0.4, 2.4, 0);
const earR = earL.clone(); earR.position.x = 0.4;
const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), eyeMat); eyeL.position.set(-0.18, 2.05, 0.5);
const eyeR = eyeL.clone(); eyeR.position.x = 0.18;
toy.add(body, head, earL, earR, eyeL, eyeR);
toy.traverse(o => { if (o.isMesh) o.castShadow = true; });
scene.add(toy);

const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.06, 16, 80), new THREE.MeshStandardMaterial({ color: 0x2a6df4 }));
ring.rotation.x = Math.PI / 2; ring.position.y = 0.05;
scene.add(ring);

// GSAP timeline
const tl = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: "sine.inOut" } });
tl.to(toy.position, { y: 1.2, duration: 0.6 }, 0)
  .to(toy.rotation, { y: Math.PI * 2, duration: 2.4, ease: "none" }, 0)
  .to(toy.scale, { x: 1.1, y: 0.9, z: 1.1, duration: 0.3, yoyo: true, repeat: 1 }, 0)
  .to(ring.scale, { x: 1.3, y: 1.3, z: 1.3, duration: 1.2 }, 0)
  .to(camera.position, { x: 3, duration: 2.4, onUpdate: () => camera.lookAt(0, 0.8, 0) }, 0);
window.__studio = { tl, renderer, scene, ready: true };

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
renderer.setAnimationLoop(() => renderer.render(scene, camera));
