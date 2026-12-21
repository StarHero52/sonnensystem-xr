// stammt aus dem cg-kürteil (sonnensystem-cg, gruppenarbeit)
// geändert für mr: hängt an einer gruppe statt an der szene, umlauf und rotation als funktion
import * as THREE from "three";
import { planeten, mond as mondDaten } from "./daten.js";

// gruppe: enthält das ganze sonnensystem, main.js skaliert und platziert sie
export const gruppe = new THREE.Group();

const texturLoader = new THREE.TextureLoader();

function ladeTextur(datei) {
  const textur = texturLoader.load("./assets/texturen/" + datei);
  textur.colorSpace = THREE.SRGBColorSpace;
  return textur;
}

function erstelleBahnlinie(radius) {
  const punkte = [];
  for (let i = 0; i < 128; i++) {
    const winkel = (2 * Math.PI * i) / 128;
    punkte.push(
      new THREE.Vector3(
        radius * Math.cos(winkel),
        0,
        radius * Math.sin(winkel),
      ),
    );
  }

  return new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(punkte),
    new THREE.LineBasicMaterial({
      color: 0xb3c9e8,
      transparent: true,
      opacity: 0.4,
    }),
  );
}
function abstandInEinheiten(abstandMioKM) {
  return Math.sqrt(abstandMioKM);
}
function radiusInEinheiten(durchmesserKm) {
  return Math.sqrt(durchmesserKm) / Math.sqrt(12756); // 12756 - durchmesser der Erde
}
// sonne: kugel (radius 5, 64 x 32 segmente)
// MeshBasicMaterial wird nicht beleuchtet, die sonne leuchtet ja selbst
const sonne = new THREE.Mesh(
  new THREE.SphereGeometry(5, 64, 32),
  new THREE.MeshBasicMaterial({ map: ladeTextur("sonne.svg") }),
);
gruppe.add(sonne);

const sonnenLicht = new THREE.PointLight(0xffffff, 2.5, 0, 0);
gruppe.add(sonnenLicht);
gruppe.add(new THREE.AmbientLight(0xffffff, 0.1));

// baut einen planeten aus einem eintrag in daten.js:
// bahn (drehpunkt in der sonne) -> system (position auf der bahn) -> kugel (dreht sich um sich selbst)
function erstellePlanet(daten) {
  const abstand = abstandInEinheiten(daten.abstandSonneMio);
  const bahn = new THREE.Group();
  gruppe.add(bahn, erstelleBahnlinie(abstand));
  const system = new THREE.Group();
  system.position.x = abstand;
  bahn.add(system);
  const kugel = new THREE.Mesh(
    new THREE.SphereGeometry(radiusInEinheiten(daten.durchmesserKm), 64, 32),
    new THREE.MeshStandardMaterial({ map: ladeTextur(daten.textur) }),
  );
  system.add(kugel);
  return { daten, bahn, system, kugel };
}

// alle planeten erstellen, die fertigen objekte für den render-loop merken
const planetenObjekt = [];
for (const daten of planeten) {
  planetenObjekt.push(erstellePlanet(daten));
}

// abstand mond-erde, nicht skaliert (echt wäre er zu klein, um ihn zu sehen)
const mondAbstand = 2;

// mondBahn: drehpunkt in der erde. hängt am system der erde, nicht an der kugel,
// sonst würde sich der mond mit der eigenrotation mitdrehen
const erdObjekt = planetenObjekt.find((p) => p.daten.name === "Erde");
const mondBahn = new THREE.Group();
erdObjekt.system.add(mondBahn, erstelleBahnlinie(mondAbstand));

// mond: radius 0.3, 2 einheiten von der erde entfernt (relativ zur mondBahn)
const mond = new THREE.Mesh(
  new THREE.SphereGeometry(0.3, 32, 16),
  new THREE.MeshStandardMaterial({ map: ladeTextur("mond.svg") }),
);
mondBahn.add(mond);
mond.position.x = mondAbstand;

// stellt umlauf und eigenrotation für einen zeitpunkt ein, beides nach nasa-daten
export function aktualisiere(simTage) {
  mondBahn.rotation.y = (2 * Math.PI * simTage) / mondDaten.umlaufzeitTage;
  for (const p of planetenObjekt) {
    p.bahn.rotation.y = (2 * Math.PI * simTage) / p.daten.umlaufzeitTage;
    p.kugel.rotation.y =
      (2 * Math.PI * simTage) / (p.daten.rotationsdauerStunden / 24);
  }
}
