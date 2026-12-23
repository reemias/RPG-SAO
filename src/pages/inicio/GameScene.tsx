import {
  useEffect,
  useMemo,
  useRef,
  type ComponentRef,
  type RefObject,
} from "react";
import {
  Html,
  KeyboardControls,
  OrbitControls,
  Sky,
  useKeyboardControls,
} from "@react-three/drei";
import {
  CapsuleCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  type RapierRigidBody,
} from "@react-three/rapier";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore } from "./gameStore";

type GameControl =
  | "forward"
  | "backward"
  | "left"
  | "right"
  | "sprint"
  | "slot1"
  | "slot2"
  | "slot3"
  | "slot4";

const controlsMap = [
  { name: "forward", keys: ["ArrowUp", "KeyW"] },
  { name: "backward", keys: ["ArrowDown", "KeyS"] },
  { name: "left", keys: ["ArrowLeft", "KeyA"] },
  { name: "right", keys: ["ArrowRight", "KeyD"] },
  { name: "sprint", keys: ["ShiftLeft", "ShiftRight"] },
  { name: "slot1", keys: ["Digit1"] },
  { name: "slot2", keys: ["Digit2"] },
  { name: "slot3", keys: ["Digit3"] },
  { name: "slot4", keys: ["Digit4"] },
];

type OrbitControlsHandle = ComponentRef<typeof OrbitControls>;

export default function GameScene() {
  const orbitRef = useRef<OrbitControlsHandle | null>(null);

  return (
    <KeyboardControls map={controlsMap}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{
          position: [0, 5.2, 11.7],
          fov: 55,
          near: 0.1,
          far: 200,
        }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl, scene }) => {
          scene.background = new THREE.Color(0x9bc0e8);
          scene.fog = new THREE.FogExp2(0x9bc0e8, 0.018);
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          gl.shadowMap.type = THREE.PCFShadowMap;
        }}
      >
        <Sky distance={450000} sunPosition={[18, 28, 14]} />
        <hemisphereLight args={[0xcfe6ff, 0x3b4a2a, 0.85]} />
        <directionalLight
          castShadow
          position={[18, 28, 14]}
          intensity={2.4}
          color={0xfff1d0}
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={1}
          shadow-camera-far={90}
          shadow-camera-left={-35}
          shadow-camera-right={35}
          shadow-camera-top={35}
          shadow-camera-bottom={-35}
          shadow-bias={-0.0005}
        />

        <Physics gravity={[0, -9.81, 0]} timeStep={1 / 60}>
          <Village />
          <Player orbitRef={orbitRef} />
        </Physics>

        <OrbitControls
          ref={orbitRef}
          makeDefault
          target={[0, 1.6, 5.5]}
          minDistance={3.2}
          maxDistance={11}
          maxPolarAngle={Math.PI / 2 - 0.05}
          enablePan={false}
          enableDamping
          dampingFactor={0.08}
        />
      </Canvas>
    </KeyboardControls>
  );
}

function Village() {
  return (
    <>
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[80, 0.2, 80]} position={[0, -0.2, 0]} />
      </RigidBody>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.02} receiveShadow>
        <planeGeometry args={[160, 160]} />
        <meshStandardMaterial color="#526f37" roughness={1} />
      </mesh>

      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, 0.015, -8]}
        receiveShadow
      >
        <planeGeometry args={[5.5, 80]} />
        <meshStandardMaterial color="#71695d" roughness={0.95} />
      </mesh>
      <Grass />
      <Pebbles />

      <VillageSign />
      {houses.map((house) => (
        <House key={house.name} {...house} />
      ))}
      {trees.map((tree) => (
        <Tree key={tree.name} {...tree} />
      ))}
      <MapBounds />
    </>
  );
}

function Grass() {
  const grassRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = grassRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    let instance = 0;
    for (let i = 0; i < 900; i += 1) {
      const x = (Math.random() - 0.5) * 70;
      const z = (Math.random() - 0.5) * 70;
      if (Math.abs(x) < 3.1) continue;

      const scale = 0.7 + Math.random() * 1.2;
      dummy.position.set(x, 0.25, z);
      dummy.rotation.set(0, Math.random() * Math.PI, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(instance, dummy.matrix);
      instance += 1;
    }

    mesh.count = instance;
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh
      ref={grassRef}
      args={[undefined, undefined, 900]}
      castShadow
      receiveShadow
    >
      <coneGeometry args={[0.08, 0.55, 4]} />
      <meshStandardMaterial color="#4b6e2e" roughness={1} />
    </instancedMesh>
  );
}

function Pebbles() {
  const pebblesRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = pebblesRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    for (let i = 0; i < 220; i += 1) {
      const side = Math.random() > 0.5 ? 1 : -1;
      const scale = 0.6 + Math.random() * 1.1;
      dummy.position.set(
        side * (2.6 + Math.random() * 1.2),
        0.08,
        -45 + Math.random() * 80,
      );
      dummy.rotation.set(
        Math.random() * 3,
        Math.random() * 3,
        Math.random() * 3,
      );
      dummy.scale.set(scale, scale * 0.6, scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh
      ref={pebblesRef}
      args={[undefined, undefined, 220]}
      castShadow
      receiveShadow
    >
      <dodecahedronGeometry args={[0.18, 0]} />
      <meshStandardMaterial color="#7c7568" roughness={1} />
    </instancedMesh>
  );
}

interface HouseData {
  name: string;
  x: number;
  z: number;
  rotation: number;
  width: number;
  depth: number;
  height: number;
}

const houses: HouseData[] = [
  { name: "casa-1", x: -5.2, z: -3, rotation: Math.PI / 7, width: 5.2, depth: 4.6, height: 3.2 },
  { name: "casa-2", x: -6.2, z: -12, rotation: Math.PI / 10, width: 5.6, depth: 4.8, height: 3.5 },
  { name: "casa-3", x: 5, z: -2.5, rotation: -Math.PI / 6, width: 5.4, depth: 4.8, height: 3.3 },
  { name: "casa-4", x: 6.8, z: -13, rotation: -Math.PI / 8, width: 5, depth: 4.4, height: 3.1 },
  { name: "casa-5", x: -7.5, z: 7, rotation: Math.PI / 5, width: 5, depth: 4.5, height: 3 },
  { name: "casa-6", x: 7.8, z: 8, rotation: -Math.PI / 5, width: 5.2, depth: 4.6, height: 3.2 },
];

function House({
  x,
  z,
  rotation,
  width,
  depth,
  height,
}: HouseData) {
  const roofHeight = 2.4;
  const roofLength = Math.hypot(width / 2 + 0.45, roofHeight);
  const roofAngle = Math.atan2(roofHeight, width / 2 + 0.45);
  const wallTop = 0.6 + height;

  return (
    <>
      <RigidBody
        type="fixed"
        colliders={false}
        position={[x, wallTop / 2, z]}
        rotation={[0, rotation, 0]}
      >
        <CuboidCollider args={[width / 2, wallTop / 2, depth / 2]} />
      </RigidBody>

      <group position={[x, 0, z]} rotation={[0, rotation, 0]}>
        <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[width + 0.3, 0.6, depth + 0.3]} />
          <meshStandardMaterial color="#6b665c" roughness={1} />
        </mesh>
        <mesh position={[0, 0.6 + height / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[width, height, depth]} />
          <meshStandardMaterial color="#523b2a" roughness={0.85} />
        </mesh>

        {[-1, 1].map((side) =>
          [-1, 1].map((front) => (
            <mesh
              key={`${side}-${front}`}
              position={[
                (side * width) / 2,
                0.6 + height / 2,
                (front * depth) / 2,
              ]}
              castShadow
            >
              <boxGeometry args={[0.18, height, 0.18]} />
              <meshStandardMaterial color="#2b1e14" roughness={0.9} />
            </mesh>
          )),
        )}

        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([side, front]) => (
          <mesh
            key={`window-${side}-${front}`}
            position={[
              side * width * 0.22,
              2.1,
              front * (depth / 2 + 0.07),
            ]}
          >
            <planeGeometry args={[0.7, 0.95]} />
            <meshStandardMaterial
              color="#ffb347"
              emissive="#ff8c1a"
              emissiveIntensity={2.2}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}

        <mesh
          position={[-width / 4, wallTop + roofHeight / 2, 0]}
          rotation-z={roofAngle}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[roofLength, 0.22, depth + 0.9]} />
          <meshStandardMaterial color="#3b3835" roughness={0.9} />
        </mesh>
        <mesh
          position={[width / 4, wallTop + roofHeight / 2, 0]}
          rotation-z={-roofAngle}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[roofLength, 0.22, depth + 0.9]} />
          <meshStandardMaterial color="#3b3835" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.6, depth / 2 + 0.08]} castShadow>
          <boxGeometry args={[1.1, 2, 0.15]} />
          <meshStandardMaterial color="#2a1a0f" roughness={0.8} />
        </mesh>
        <mesh position={[width * 0.25, wallTop + 1.1, -depth * 0.15]} castShadow>
          <boxGeometry args={[0.7, 1.8, 0.7]} />
          <meshStandardMaterial color="#5b5650" roughness={1} />
        </mesh>
      </group>
    </>
  );
}

interface TreeData {
  name: string;
  x: number;
  z: number;
  scale: number;
}

const trees: TreeData[] = [
  { name: "arvore-1", x: -3.2, z: 2.5, scale: 1.15 },
  { name: "arvore-2", x: 4.4, z: -8.5, scale: 1.25 },
  { name: "arvore-3", x: -8.5, z: -5, scale: 1.1 },
  { name: "arvore-4", x: 9, z: -4, scale: 1.2 },
  { name: "arvore-5", x: -4, z: 12, scale: 1 },
  { name: "arvore-6", x: 5.5, z: 13, scale: 1.1 },
  { name: "arvore-7", x: -11, z: -15, scale: 1.3 },
  { name: "arvore-8", x: 11, z: -18, scale: 1.25 },
];

function Tree({ x, z, scale }: TreeData) {
  const canopyLayers = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => ({
        y: (4.6 + index * 0.45) * scale,
        radius: (1.5 - index * 0.12) * scale,
        x: (Math.random() - 0.5) * 1.6 * scale,
        z: (Math.random() - 0.5) * 1.6 * scale,
      })),
    [scale],
  );

  return (
    <>
      <RigidBody
        type="fixed"
        colliders={false}
        position={[x, 1.5 * scale, z]}
      >
        <CuboidCollider args={[0.55 * scale, 1.5 * scale, 0.55 * scale]} />
      </RigidBody>
      <group position={[x, 0, z]}>
        <mesh position={[0, 2.6 * scale, 0]} castShadow receiveShadow>
          <cylinderGeometry
            args={[0.28 * scale, 0.48 * scale, 5.2 * scale, 10]}
          />
          <meshStandardMaterial color="#3d2c1f" roughness={1} />
        </mesh>
        {canopyLayers.map((layer, index) => (
          <mesh
            key={index}
            position={[layer.x, layer.y, layer.z]}
            castShadow
            receiveShadow
          >
            <dodecahedronGeometry args={[layer.radius, 1]} />
            <meshStandardMaterial
              color={index % 2 === 0 ? "#2f4d1e" : "#3d6426"}
              roughness={1}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}

function VillageSign() {
  return (
    <group position={[0, 0, -7]}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <boxGeometry args={[0.2, 2.4, 0.2]} />
        <meshStandardMaterial color="#3d2c1f" />
      </mesh>
      <mesh position={[0, 2.25, 0]} castShadow>
        <boxGeometry args={[3.2, 0.75, 0.18]} />
        <meshStandardMaterial color="#523b2a" />
      </mesh>
      <Html position={[0, 2.25, 0.12]} center distanceFactor={10}>
        <span
          style={{
            color: "#f3e9d2",
            fontFamily: "Georgia, serif",
            fontSize: "13px",
            fontWeight: 700,
            letterSpacing: "2px",
            whiteSpace: "nowrap",
            textShadow: "0 1px 3px #000",
          }}
        >
          VILA DO REINO
        </span>
      </Html>
    </group>
  );
}

function MapBounds() {
  return (
    <>
      <RigidBody type="fixed" colliders={false} position={[0, 2, -30]}>
        <CuboidCollider args={[30, 2, 0.5]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={[0, 2, 30]}>
        <CuboidCollider args={[30, 2, 0.5]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={[-30, 2, 0]}>
        <CuboidCollider args={[0.5, 2, 30]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={[30, 2, 0]}>
        <CuboidCollider args={[0.5, 2, 30]} />
      </RigidBody>
    </>
  );
}

interface PlayerProps {
  orbitRef: RefObject<OrbitControlsHandle | null>;
}

function Player({ orbitRef }: PlayerProps) {
  const bodyRef = useRef<RapierRigidBody>(null);
  const torsoRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const capeRef = useRef<THREE.Mesh>(null);
  const targetRef = useRef(new THREE.Vector3());
  const elapsedRef = useRef(0);
  const walkPhaseRef = useRef(0);
  const lastSlotRef = useRef(2);
  const [, getControls] = useKeyboardControls<GameControl>();
  const helmetGeometry = useMemo(
    () =>
      new THREE.SphereGeometry(
        0.25,
        16,
        12,
        0,
        Math.PI * 2,
        0,
        Math.PI * 0.62,
      ),
    [],
  );

  useFrame(({ camera }, rawDelta) => {
    const body = bodyRef.current;
    if (!body) return;

    const delta = Math.min(rawDelta, 0.05);
    const input = getControls();
    const forward = Number(input.forward) - Number(input.backward);
    const sideways = Number(input.right) - Number(input.left);

    const cameraForward = camera.getWorldDirection(new THREE.Vector3());
    cameraForward.y = 0;
    cameraForward.normalize();
    const cameraRight = new THREE.Vector3().crossVectors(
      cameraForward,
      new THREE.Vector3(0, 1, 0),
    );
    const direction = cameraForward
      .multiplyScalar(forward)
      .add(cameraRight.multiplyScalar(sideways));
    const moving = direction.lengthSq() > 0.001;
    if (moving) direction.normalize();

    const sprinting = moving && input.sprint;
    const speed = sprinting ? 7.2 : 4.2;
    const currentVelocity = body.linvel();
    body.setLinvel(
      {
        x: direction.x * speed,
        y: currentVelocity.y,
        z: direction.z * speed,
      },
      true,
    );

    if (moving) {
      const yaw = Math.atan2(direction.x, direction.z);
      body.setRotation(
        new THREE.Quaternion().setFromAxisAngle(
          new THREE.Vector3(0, 1, 0),
          yaw,
        ),
        true,
      );
      walkPhaseRef.current += delta * (sprinting ? 13 : 9);
    }

    const swing = moving ? Math.sin(walkPhaseRef.current) * 0.55 : 0;
    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.8;
    if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.8;
    if (torsoRef.current) {
      torsoRef.current.position.y = 1.25 + (moving ? Math.abs(swing) * 0.04 : 0);
    }
    if (capeRef.current) {
      capeRef.current.rotation.x = moving ? 0.35 : 0.18;
    }

    const pressedSlot = input.slot1
      ? 0
      : input.slot2
        ? 1
        : input.slot3
          ? 2
          : input.slot4
            ? 3
            : null;
    if (pressedSlot !== null && pressedSlot !== lastSlotRef.current) {
      lastSlotRef.current = pressedSlot;
      useGameStore.getState().setActiveSlot(pressedSlot);
    }

    const position = body.translation();
    targetRef.current.set(position.x, position.y + 0.8, position.z);
    const controls = orbitRef.current;
    if (controls) {
      controls.target.lerp(targetRef.current, 1 - Math.exp(-8 * delta));
      controls.update();
    }

    elapsedRef.current += delta;
    if (elapsedRef.current >= 0.1) {
      useGameStore.getState().updateMovement(
        (360 - THREE.MathUtils.radToDeg(controls?.getAzimuthalAngle() ?? 0) + 360) %
          360,
        moving,
        sprinting,
        elapsedRef.current,
      );
      elapsedRef.current = 0;
    }
  });

  return (
    <RigidBody
      ref={bodyRef}
      colliders={false}
      position={[0, 0.82, 5.5]}
      enabledRotations={[false, true, false]}
      linearDamping={7}
      angularDamping={8}
      canSleep={false}
    >
      <CapsuleCollider args={[0.5, 0.32]} friction={0.1} restitution={0} />
      <group position={[0, -0.82, 0]}>
        <mesh ref={torsoRef} position={[0, 1.25, 0]} castShadow>
          <capsuleGeometry args={[0.34, 0.7, 6, 12]} />
          <meshStandardMaterial
            color="#2c2c30"
            metalness={0.75}
            roughness={0.38}
          />
        </mesh>
        <mesh position={[0, 1.95, 0]} castShadow>
          <sphereGeometry args={[0.22, 16, 16]} />
          <meshStandardMaterial color="#8a5a3b" roughness={0.8} />
        </mesh>
        <mesh
          position={[0, 1.97, 0]}
          castShadow
          geometry={helmetGeometry}
        >
          <meshStandardMaterial
            color="#2c2c30"
            metalness={0.75}
            roughness={0.38}
          />
        </mesh>
        <mesh ref={leftArmRef} position={[-0.46, 1.35, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.55, 4, 8]} />
          <meshStandardMaterial color="#2c2c30" metalness={0.75} roughness={0.38} />
        </mesh>
        <mesh ref={rightArmRef} position={[0.46, 1.35, 0]} castShadow>
          <capsuleGeometry args={[0.1, 0.55, 4, 8]} />
          <meshStandardMaterial color="#2c2c30" metalness={0.75} roughness={0.38} />
        </mesh>
        <mesh ref={leftLegRef} position={[-0.17, 0.5, 0]} castShadow>
          <capsuleGeometry args={[0.13, 0.6, 4, 8]} />
          <meshStandardMaterial color="#2c2c30" metalness={0.75} roughness={0.38} />
        </mesh>
        <mesh ref={rightLegRef} position={[0.17, 0.5, 0]} castShadow>
          <capsuleGeometry args={[0.13, 0.6, 4, 8]} />
          <meshStandardMaterial color="#2c2c30" metalness={0.75} roughness={0.38} />
        </mesh>
        <mesh ref={capeRef} position={[0, 1.15, 0.32]} rotation-x={0.18}>
          <planeGeometry args={[0.78, 1.45, 1, 6]} />
          <meshStandardMaterial
            color="#7d1f1f"
            roughness={0.95}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh
          position={[-0.16, 1.3, 0.38]}
          rotation={[0.2, 0, 0.55]}
          castShadow
        >
          <boxGeometry args={[0.1, 1.75, 0.04]} />
          <meshStandardMaterial
            color="#cfd4da"
            metalness={1}
            roughness={0.18}
          />
        </mesh>
      </group>
    </RigidBody>
  );
}
