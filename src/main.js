// renderer, render-loop, vr-button
import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// grundgerüst
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000008);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.01, 100);
camera.position.set(0, 1.6, 0.5); // ungefähr kopfhöhe

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.xr.enabled = true;
document.body.appendChild(renderer.domElement);
document.body.appendChild(VRButton.createButton(renderer));

// sonnensystem als gruppe, ca. 1,5 m vor dem nutzer (1 einheit = 1 m)
const system = new THREE.Group();
system.position.set(0, 1.4, -1.5);
scene.add(system);

// desktop-steuerung (in vr übernimmt das headset die kamera)
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.copy(system.position);
controls.update();

// licht
scene.add(new THREE.AmbientLight(0xffffff, 0.15));
system.add(new THREE.PointLight(0xffffff, 3, 0, 0)); // decay 0: kleiner maßstab

// sonne
const sonne = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 32, 16),
    new THREE.MeshBasicMaterial({ color: 0xffcc33 })
);
system.add(sonne);

// planeten (nicht maßstabsgetreu, umlauf in sekunden)
const planetenDaten = [
    { name: 'merkur', radius: 0.015, abstand: 0.20, farbe: 0xaaaaaa, umlauf: 4 },
    { name: 'venus',  radius: 0.025, abstand: 0.30, farbe: 0xe8c07d, umlauf: 10 },
    { name: 'erde',   radius: 0.027, abstand: 0.42, farbe: 0x3a7bd5, umlauf: 16 },
    { name: 'mars',   radius: 0.020, abstand: 0.55, farbe: 0xc1440e, umlauf: 30 },
];

const bahnMaterial = new THREE.LineBasicMaterial({ color: 0x444466 });
const planeten = planetenDaten.map((p) => {
    // pivot dreht sich um die sonne, planet sitzt im abstand darauf
    const pivot = new THREE.Object3D();
    pivot.rotation.y = Math.random() * Math.PI * 2;
    system.add(pivot);

    const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(p.radius, 24, 12),
        new THREE.MeshStandardMaterial({ color: p.farbe, roughness: 1 })
    );
    mesh.position.x = p.abstand;
    mesh.name = p.name;
    pivot.add(mesh);

    // kreisbahn in der xz-ebene
    const punkte = [];
    for (let i = 0; i < 128; i++) {
        const w = (i / 128) * Math.PI * 2;
        punkte.push(new THREE.Vector3(Math.cos(w) * p.abstand, 0, Math.sin(w) * p.abstand));
    }
    system.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(punkte), bahnMaterial));

    return { pivot, mesh, umlauf: p.umlauf };
});

// render-loop (setAnimationLoop statt requestAnimationFrame, sonst läuft xr nicht)
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
    const dt = clock.getDelta();
    for (const p of planeten) {
        p.pivot.rotation.y += (dt / p.umlauf) * Math.PI * 2;
        p.mesh.rotation.y += dt;
    }
    renderer.render(scene, camera);
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
