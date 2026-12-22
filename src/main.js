import * as THREE from "three";
import { VRButton } from "three/addons/webxr/VRButton.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { gruppe as sonnensystem, aktualisiere } from "./cg/sonnensystem.js";
import { richteControllerEin } from "./ui/eingabe.js";

const szene = new THREE.Scene();

const kamera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.05,
  1000,
);

// renderer mit webxr und vr-button
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.xr.enabled = true;
document.body.appendChild(renderer.domElement);
document.body.appendChild(VRButton.createButton(renderer));

// sonnensystem aus cg, auf ein zehntel verkleinert (1 einheit = 1 m).
// die sonne schwebt 2 m vor dem nutzer, er steht zwischen mars- und jupiterbahn
sonnensystem.scale.setScalar(0.1);
sonnensystem.position.set(0, 1.4, -2);
szene.add(sonnensystem);
const controller = richteControllerEin(szene, renderer);

// kamera am rechner: gleicher blick wie in cg. in vr übernimmt das headset
kamera.position.set(0, 6, 11.5).add(sonnensystem.position);
const controls = new OrbitControls(kamera, renderer.domElement);
controls.listenToKeyEvents(window);
controls.mouseButtons = {
  LEFT: THREE.MOUSE.PAN,
  MIDDLE: THREE.MOUSE.DOLLY,
  RIGHT: THREE.MOUSE.ROTATE,
};
controls.target.copy(sonnensystem.position);

const uhr = new THREE.Clock();
let simTage = 0;
const tageProSekunde = 1;

// render-loop: setAnimationLoop statt requestAnimationFrame, sonst läuft vr nicht
renderer.setAnimationLoop(() => {
  simTage += uhr.getDelta() * tageProSekunde;
  aktualisiere(simTage);
  if (!renderer.xr.isPresenting) controls.update();
  renderer.render(szene, kamera);
});

// bei größenänderung kamera und canvas anpassen, sonst wird das bild verzerrt
window.addEventListener("resize", () => {
  kamera.aspect = window.innerWidth / window.innerHeight;
  kamera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
