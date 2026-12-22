import * as THREE from "three";

export function richteControllerEin(szene, renderer) {
  console.log("test");
  const liste = [];
  for (let i = 0; i < 2; i++) {
    const controller = renderer.xr.getController(i);
    controller.addEventListener("connected", (event) => {
      const { handedness, hand } = event.data;
      console.log(i, handedness, Boolean(hand));
    });
    szene.add(controller);
    liste.push(controller);
  }
  return liste;
}
