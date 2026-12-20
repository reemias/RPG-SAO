import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import style from "./ThreeScene.module.css";

type SceneKind = "oracle" | "character" | "village";

interface ThreeSceneProps {
  kind: SceneKind;
  race?: string | null;
  characterClass?: string | null;
}

function material(color: THREE.ColorRepresentation, roughness = 0.82) {
  return new THREE.MeshStandardMaterial({ color, roughness });
}

function addMesh(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  color: THREE.ColorRepresentation,
  position: [number, number, number],
  scale?: [number, number, number],
  customMaterial?: THREE.Material,
) {
  const mesh = new THREE.Mesh(geometry, customMaterial ?? material(color));
  mesh.position.set(...position);
  if (scale) mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function normalizeLabel(value: string | null | undefined): string {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function addWeapon(
  group: THREE.Group,
  characterClass: string,
  race: string,
) {
  const metal = 0xb9c4c8;
  if (characterClass === "guerreiro" && race === "goblin") {
    for (const side of [-1, 1]) {
      addMesh(group, new THREE.CylinderGeometry(0.045, 0.06, 0.9, 7), 0x503b2d, [side * 0.9, 1.33, 0.18]);
      const axeHead = addMesh(group, new THREE.BoxGeometry(0.42, 0.46, 0.14), 0x687276, [side * 1.05, 1.85, 0.18]);
      axeHead.rotation.z = side * -0.18;
      addMesh(group, new THREE.BoxGeometry(0.12, 0.55, 0.16), 0x8c999b, [side * 1.25, 1.88, 0.18]);
    }
    return;
  }

  if (characterClass === "guerreiro" && race === "anao") {
    addMesh(group, new THREE.CylinderGeometry(0.055, 0.07, 0.85, 8), 0x65432e, [-0.9, 1.34, 0.16]);
    addMesh(group, new THREE.BoxGeometry(0.48, 0.38, 0.38), 0x69757a, [-0.9, 1.9, 0.16]);
    addMesh(group, new THREE.BoxGeometry(0.62, 0.11, 0.4), 0x899397, [-0.9, 2.12, 0.16]);
  }

  if (characterClass === "mago" || characterClass === "curandeiro") {
    addMesh(group, new THREE.CylinderGeometry(0.045, 0.075, 1.65, 8), 0x68472f, [0.86, 1.45, 0.16]);
    const crystalColor = characterClass === "mago" ? 0x79c6f2 : 0x9fe5a5;
    const crystalMaterial = new THREE.MeshStandardMaterial({
      color: crystalColor,
      emissive: crystalColor,
      emissiveIntensity: 1.2,
      transparent: true,
      opacity: 0.82,
    });
    addMesh(
      group,
      new THREE.OctahedronGeometry(0.28),
      crystalColor,
      [0.86, 2.34, 0.16],
      undefined,
      crystalMaterial,
    );
    return;
  }

  if (characterClass === "arqueiro") {
    const bowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.02, 0.75, 0.18),
      new THREE.Vector3(1.34, 1.15, 0.18),
      new THREE.Vector3(1.4, 1.62, 0.18),
      new THREE.Vector3(1.02, 2.1, 0.18),
    ]);
    const bow = new THREE.Mesh(
      new THREE.TubeGeometry(bowCurve, 24, 0.055, 7, false),
      material(0x875b36),
    );
    bow.castShadow = true;
    group.add(bow);
    addMesh(group, new THREE.CylinderGeometry(0.018, 0.018, 1.35, 5), 0xe7d9bb, [1.01, 1.43, 0.2]);
    addMesh(group, new THREE.CylinderGeometry(0.025, 0.025, 1.15, 5), 0x725033, [-0.48, 1.9, -0.3]);
    for (const offset of [-0.08, 0, 0.08]) {
      addMesh(group, new THREE.ConeGeometry(0.045, 0.16, 5), metal, [-0.48 + offset, 2.54, -0.3]);
    }
    return;
  }

  if (characterClass === "ferreiro") {
    addMesh(group, new THREE.CylinderGeometry(0.055, 0.075, 0.88, 8), 0x65432e, [0.9, 1.35, 0.16]);
    addMesh(group, new THREE.BoxGeometry(0.56, 0.34, 0.38), 0x69757a, [0.9, 1.91, 0.16]);
    addMesh(group, new THREE.BoxGeometry(0.38, 0.09, 0.42), 0x899397, [0.9, 2.13, 0.16]);
    return;
  }

  addMesh(group, new THREE.CylinderGeometry(0.055, 0.065, 0.42, 8), 0x65432e, [0.88, 1.18, 0.2]);
  addMesh(group, new THREE.BoxGeometry(0.48, 0.09, 0.12), 0xc5a75d, [0.88, 1.41, 0.2]);
  addMesh(group, new THREE.BoxGeometry(0.1, 0.78, 0.045), metal, [0.88, 1.83, 0.2]);
  addMesh(group, new THREE.ConeGeometry(0.07, 0.18, 4), 0xe2e6e5, [0.88, 2.29, 0.2]);
}

function makeCharacter(
  race: string | null | undefined,
  characterClass?: string | null,
) {
  const group = new THREE.Group();
  const normalizedRace = normalizeLabel(race);
  const normalizedClass = normalizeLabel(characterClass);
  const colors: Record<string, number> = {
    slime: 0x54d8b0,
    goblin: 0x75a84b,
    duende: 0xb9a454,
    gnomo: 0xb9a454,
    humano: 0xc98e69,
    anão: 0xb97852,
    anao: 0xb97852,
    demônio: 0x9b4a50,
    demonio: 0x9b4a50,
    anjo: 0xe9c982,
    fantasma: 0x72d9e8,
    fantasmaanjo: 0x72d9e8,
    orc: 0x668d54,
    "homem lagarto": 0x54866a,
    homemlagarto: 0x54866a,
    espantalho: 0xc0a164,
  };
  const skin = colors[normalizedRace] ?? colors.humano;
  const dwarf = normalizedRace === "anao";
  const goblin = normalizedRace === "goblin" || normalizedRace === "orc";
  const gnome = normalizedRace === "duende" || normalizedRace === "gnomo";
  const angel = normalizedRace === "anjo" || normalizedRace === "fantasmaanjo";
  const ghost = angel || normalizedRace === "fantasma";
  const classColors: Record<string, { clothes: number; armor: number; accent: number }> = {
    mago: { clothes: 0x243554, armor: 0x334a6a, accent: 0x78bde2 },
    guerreiro: { clothes: 0x34404a, armor: 0x879196, accent: 0xc4a458 },
    paladino: { clothes: 0xf0eee4, armor: 0xd4d8d5, accent: 0xd5b45b },
    arqueiro: { clothes: 0x354a3c, armor: 0x6d765c, accent: 0x9a7045 },
    ferreiro: { clothes: 0x503b31, armor: 0x80553c, accent: 0xe1813f },
    curandeiro: { clothes: 0x405647, armor: 0x788c73, accent: 0x9fe5a5 },
  };
  const palette = classColors[normalizedClass] ?? classColors.guerreiro;
  const bodyHeight = dwarf ? 1.8 : gnome ? 1.75 : 2;

  if (normalizedRace === "slime") {
    const blobMaterial = new THREE.MeshStandardMaterial({
      color: skin,
      roughness: 0.22,
      transparent: true,
      opacity: 0.82,
      emissive: 0x154e40,
      emissiveIntensity: 0.35,
    });
    addMesh(
      group,
      new THREE.SphereGeometry(0.72, 16, 12),
      skin,
      [0, 0.82, 0],
      [0.86, 1.1, 0.75],
      blobMaterial,
    );
    for (const x of [-0.2, 0.2]) {
      addMesh(group, new THREE.SphereGeometry(0.07, 8, 6), 0x142522, [x, 0.94, 0.58]);
    }
    return group;
  }

  if (dwarf) group.scale.set(1.12, 0.8, 1.08);
  if (gnome) group.scale.set(0.82, 0.82, 0.82);
  if (goblin) group.scale.set(0.9, 0.92, 0.94);

  if (["guerreiro", "paladino", "arqueiro"].includes(normalizedClass)) {
    const capeColor =
      normalizedClass === "paladino"
        ? 0xeee7d7
        : normalizedClass === "arqueiro"
          ? 0x304c42
          : 0x30445e;
    const capeMaterial = new THREE.MeshStandardMaterial({
      color: capeColor,
      side: THREE.DoubleSide,
      roughness: 0.95,
    });
    addMesh(
      group,
      new THREE.PlaneGeometry(1.2, 1.8),
      capeColor,
      [0, 1.2, -0.43],
      undefined,
      capeMaterial,
    );
  }

  const torsoMaterial = ghost
    ? new THREE.MeshStandardMaterial({
        color: 0x6bd9e6,
        transparent: true,
        opacity: 0.74,
        emissive: 0x164c68,
        emissiveIntensity: 0.8,
      })
    : material(palette.clothes);
  addMesh(
    group,
    new THREE.CapsuleGeometry(dwarf ? 0.62 : 0.49, 0.82, 5, 9),
    palette.clothes,
    [0, 1.25, 0],
    undefined,
    torsoMaterial,
  );
  addMesh(group, new THREE.SphereGeometry(0.4, 12, 10), skin, [0, bodyHeight, 0]);
  addMesh(group, new THREE.CylinderGeometry(0.13, 0.17, 0.74, 8), palette.clothes, [-0.58, 1.2, 0]);
  addMesh(group, new THREE.CylinderGeometry(0.13, 0.17, 0.74, 8), palette.clothes, [0.58, 1.2, 0]);
  addMesh(group, new THREE.CylinderGeometry(0.15, 0.19, 0.78, 8), 0x30333a, [-0.24, 0.4, 0]);
  addMesh(group, new THREE.CylinderGeometry(0.15, 0.19, 0.78, 8), 0x30333a, [0.24, 0.4, 0]);

  for (const side of [-1, 1]) {
    addMesh(group, new THREE.SphereGeometry(0.28, 9, 7), palette.armor, [side * 0.56, 1.76, 0]);
    addMesh(group, new THREE.SphereGeometry(0.055, 8, 6), ghost ? 0x98f1ff : 0x171717, [side * 0.15, bodyHeight + 0.02, 0.35]);
  }
  addMesh(group, new THREE.BoxGeometry(0.82, 0.12, 0.16), palette.accent, [0, 0.83, 0.36]);

  if (normalizedClass === "mago" || normalizedClass === "curandeiro") {
    const robe = addMesh(group, new THREE.ConeGeometry(0.72, 1.05, 9), palette.clothes, [0, 0.69, 0]);
    robe.rotation.z = Math.PI;
    const hood = addMesh(group, new THREE.ConeGeometry(0.48, 0.72, 8), palette.armor, [0, bodyHeight + 0.29, -0.04]);
    hood.rotation.z = 0.06;
  } else if (normalizedClass === "paladino") {
    addMesh(group, new THREE.ConeGeometry(0.43, 0.68, 6), palette.armor, [0, bodyHeight + 0.22, 0]);
    addMesh(group, new THREE.BoxGeometry(0.42, 0.07, 0.12), 0x242932, [0, bodyHeight - 0.02, 0.34]);
    addMesh(group, new THREE.ConeGeometry(0.08, 0.28, 5), palette.accent, [0, bodyHeight + 0.68, 0]);
  } else {
    addMesh(group, new THREE.BoxGeometry(0.78, 0.72, 0.2), palette.armor, [0, 1.4, 0.39]);
    for (const side of [-1, 1]) {
      addMesh(group, new THREE.BoxGeometry(0.14, 0.66, 0.2), palette.accent, [side * 0.34, 1.4, 0.51]);
    }
  }

  const hair = dwarf
    ? normalizedClass === "mago"
      ? 0xd4d0c0
      : 0x9a4f2e
    : goblin
      ? 0x26382b
      : 0x382a23;
  if (dwarf || goblin || normalizedRace === "humano") {
    addMesh(group, new THREE.SphereGeometry(dwarf ? 0.38 : 0.34, 10, 8), hair, [0, bodyHeight - 0.18, 0.08], [1.12, 0.8, 0.88]);
  }
  if (dwarf) {
    addMesh(group, new THREE.ConeGeometry(0.24, 0.72, 8), hair, [0, bodyHeight - 0.34, 0.37], [1, 1, 0.75]).rotation.x = Math.PI;
    addMesh(group, new THREE.ConeGeometry(0.1, 0.36, 6), 0xc9a65a, [0, 0.82, 0.19]);
  }

  if (ghost) {
    if (angel) {
      for (const side of [-1, 1]) {
        addMesh(group, new THREE.SphereGeometry(0.43, 10, 8), 0x85ecf3, [side * 0.69, 1.63, -0.16], [0.58, 0.18, 0.4]);
      }
      const halo = addMesh(group, new THREE.TorusGeometry(0.42, 0.045, 7, 24), 0xd5b45b, [0, bodyHeight + 0.62, 0]);
      halo.rotation.x = Math.PI / 2;
    } else {
      addMesh(group, new THREE.ConeGeometry(0.42, 0.9, 8), 0x75dce8, [0, 0.52, -0.1], [1, 1, 0.78]).rotation.z = Math.PI;
    }
  } else if (normalizedRace === "demônio" || normalizedRace === "demonio") {
    for (const side of [-1, 1]) {
      const horn = addMesh(group, new THREE.ConeGeometry(0.14, 0.48, 6), 0x40252b, [side * 0.28, bodyHeight + 0.4, 0]);
      horn.rotation.z = side * -0.2;
    }
  } else if (goblin || gnome || normalizedRace === "homemlagarto") {
    for (const side of [-1, 1]) {
      const ear = addMesh(group, new THREE.ConeGeometry(0.16, 0.55, 5), skin, [side * 0.55, bodyHeight, 0]);
      ear.rotation.z = side * -Math.PI / 2;
    }
  }

  if (gnome) {
    const hat = addMesh(group, new THREE.ConeGeometry(0.38, 0.8, 7), 0x4c5135, [0, bodyHeight + 0.47, 0]);
    hat.rotation.z = -0.12;
    const brim = addMesh(group, new THREE.TorusGeometry(0.34, 0.055, 6, 16), 0x876b3c, [0, bodyHeight + 0.08, 0]);
    brim.rotation.x = Math.PI / 2;
    const nose = addMesh(group, new THREE.ConeGeometry(0.08, 0.34, 5), skin, [0, bodyHeight - 0.02, 0.43]);
    nose.rotation.x = Math.PI / 2;
  }

  if (normalizedRace === "goblin" && normalizedClass === "arqueiro") {
    const hood = addMesh(group, new THREE.ConeGeometry(0.52, 0.62, 7), 0x40382e, [0, bodyHeight + 0.21, -0.06]);
    hood.rotation.z = 0.08;
  }

  if (normalizedRace === "orc") {
    for (const side of [-1, 1]) {
      addMesh(group, new THREE.ConeGeometry(0.08, 0.24, 5), 0xf2e5c4, [side * 0.22, bodyHeight - 0.28, 0.34]);
    }
  }
  if (normalizedRace === "homemlagarto") {
    const tail = addMesh(group, new THREE.ConeGeometry(0.2, 0.9, 7), skin, [0, 0.85, -0.62]);
    tail.rotation.x = -Math.PI / 2;
  }
  if (normalizedRace === "espantalho") {
    addMesh(group, new THREE.BoxGeometry(1.7, 0.12, 0.12), 0x694e30, [0, 1.58, 0]);
    addMesh(group, new THREE.ConeGeometry(0.58, 0.45, 5), 0x6a563a, [0, bodyHeight + 0.48, 0]);
  }

  if (normalizedClass === "arqueiro") {
    addMesh(group, new THREE.BoxGeometry(0.34, 0.9, 0.25), palette.accent, [-0.42, 1.42, -0.25]);
  }
  if (normalizedClass === "ferreiro") {
    addMesh(group, new THREE.BoxGeometry(0.62, 0.72, 0.12), 0x68472f, [0, 1.02, 0.48]);
    addMesh(group, new THREE.BoxGeometry(0.72, 0.08, 0.15), 0xc9a65a, [0, 1.42, 0.54]);
    for (const side of [-1, 1]) {
      const goggle = addMesh(group, new THREE.TorusGeometry(0.12, 0.035, 6, 12), 0xc9a65a, [side * 0.15, bodyHeight + 0.02, 0.38]);
      goggle.scale.set(1, 0.75, 1);
    }
    addMesh(group, new THREE.BoxGeometry(0.34, 0.04, 0.06), 0xc9a65a, [0, bodyHeight + 0.02, 0.38]);
  }
  addWeapon(group, normalizedClass, normalizedRace);
  return group;
}

function makeOracle() {
  const cat = new THREE.Group();
  addMesh(cat, new THREE.SphereGeometry(0.63, 12, 10), 0x8c8580, [0, 1.05, 0], [1.1, 0.8, 0.82]);
  addMesh(cat, new THREE.SphereGeometry(0.48, 12, 10), 0xa39b93, [0, 1.95, 0]);
  for (const side of [-1, 1]) {
    const ear = addMesh(cat, new THREE.ConeGeometry(0.22, 0.62, 5), 0xa39b93, [side * 0.31, 2.42, 0]);
    ear.rotation.z = side * -0.18;
    const eye = addMesh(cat, new THREE.SphereGeometry(0.055, 8, 6), 0xe6c85f, [side * 0.16, 2, 0.42]);
    eye.scale.set(0.6, 1.3, 0.5);
  }
  const tail = addMesh(cat, new THREE.TorusGeometry(0.42, 0.09, 8, 20, Math.PI * 1.5), 0x8c8580, [0.62, 1.05, -0.2]);
  tail.rotation.z = -0.7;
  return cat;
}

function makeVillage(
  scene: THREE.Scene,
  race: string | null | undefined,
  characterClass?: string | null,
) {
  addMesh(scene, new THREE.PlaneGeometry(34, 34), 0x527447, [0, -0.12, 0]).rotation.x = -Math.PI / 2;
  addMesh(scene, new THREE.PlaneGeometry(4, 28), 0xb49a69, [0, -0.08, 0]).rotation.x = -Math.PI / 2;

  const houses: Array<[number, number, number]> = [
    [-5, 0, -4],
    [5, 0, -5],
    [-5, 0, 5],
    [5, 0, 5],
  ];
  for (const [x, , z] of houses) {
    addMesh(scene, new THREE.BoxGeometry(3, 2.2, 2.7), 0xc8a879, [x, 1.1, z]);
    const roof = addMesh(scene, new THREE.ConeGeometry(2.35, 1.6, 4), 0x70463a, [x, 3, z]);
    roof.rotation.y = Math.PI / 4;
    addMesh(scene, new THREE.BoxGeometry(0.65, 1.2, 0.12), 0x513b2b, [x, 0.65, z + 1.38]);
    addMesh(scene, new THREE.BoxGeometry(0.55, 0.55, 0.1), 0x8fc0c2, [x - 0.9, 1.45, z + 1.4]);
    addMesh(scene, new THREE.BoxGeometry(0.55, 0.55, 0.1), 0x8fc0c2, [x + 0.9, 1.45, z + 1.4]);
  }
  for (const [x, z] of [[-9, -1], [9, 1], [-9, 8], [9, -8], [0, -10]] as const) {
    addMesh(scene, new THREE.CylinderGeometry(0.2, 0.28, 1.5, 7), 0x65462f, [x, 0.75, z]);
    addMesh(scene, new THREE.ConeGeometry(1.2, 2.4, 7), 0x376144, [x, 2.6, z]);
  }
  const player = makeCharacter(race, characterClass);
  player.position.set(0, 0.08, 7);
  player.scale.setScalar(0.72);
  player.rotation.y = Math.PI;
  scene.add(player);
}

export default function ThreeScene({
  kind,
  race,
  characterClass,
}: ThreeSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
      });
    } catch {
      setError("Este dispositivo ou navegador não conseguiu iniciar o WebGL.");
      return;
    }

    setError("");
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(kind === "village" ? 0x9bc4ce : 0x172b3b);
    scene.add(new THREE.HemisphereLight(0xffe6bc, 0x365044, 2.1));
    const sun = new THREE.DirectionalLight(0xfff0cc, 3);
    sun.position.set(-5, 9, 7);
    sun.castShadow = true;
    scene.add(sun);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 3.2, 8);
    camera.lookAt(0, 1.3, 0);

    let animatedObject: THREE.Object3D | undefined;
    if (kind === "village") {
      makeVillage(scene, race, characterClass);
      camera.position.set(11, 12, 17);
      camera.lookAt(0, 0.8, 0);
      camera.fov = 42;
      camera.updateProjectionMatrix();
    } else {
      animatedObject =
        kind === "oracle" ? makeOracle() : makeCharacter(race, characterClass);
      scene.add(animatedObject);
      addMesh(scene, new THREE.CylinderGeometry(1.8, 1.8, 0.15, 32), 0x7d6948, [0, 0, 0]);
      if (kind === "oracle") {
        camera.position.set(0, 2.4, 6.8);
        camera.lookAt(0, 1.35, 0);
      }
    }

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (width === 0 || height === 0) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    let frameId = 0;
    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      if (animatedObject) animatedObject.rotation.y += 0.003;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry.dispose();
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        materials.forEach((entry) => entry.dispose());
      });
      renderer.dispose();
    };
  }, [characterClass, kind, race]);

  return (
    <div className={style.scene}>
      <canvas ref={canvasRef} aria-label={`Cena 3D: ${kind}`} />
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
