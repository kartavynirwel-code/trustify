import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useRef } from "react";
import { Shape, Path, PointLight, Group, MathUtils } from "three";
type Props = {
  done: (b: boolean) => void;
};
function profile(p: Path, k = 1) {
  p.moveTo(0, 1.72 * k);
  p.bezierCurveTo(0.65 * k, 1.38 * k, 1.12 * k, 1.32 * k, 1.48 * k, 1.22 * k);
  p.lineTo(1.46 * k, 0.13 * k);
  p.bezierCurveTo(1.43 * k, -0.8 * k, 0.8 * k, -1.37 * k, 0, -1.78 * k);
  p.bezierCurveTo(
    -0.8 * k,
    -1.37 * k,
    -1.43 * k,
    -0.8 * k,
    -1.46 * k,
    0.13 * k,
  );
  p.lineTo(-1.48 * k, 1.22 * k);
  p.bezierCurveTo(-1.12 * k, 1.32 * k, -0.65 * k, 1.38 * k, 0, 1.72 * k);
  return p;
}
const face = new Shape(),
  rim = new Shape(),
  tick = new Shape();
profile(face);
profile(rim);
rim.holes.push(profile(new Path(), 0.92));
tick.moveTo(-0.8, 0.08);
tick.lineTo(-0.56, 0.32);
tick.lineTo(-0.22, -0.035);
tick.lineTo(0.64, 0.84);
tick.lineTo(0.88, 0.6);
tick.lineTo(-0.22, -0.52);
tick.closePath();
const layers: [
  Shape,
  number,
  number,
  number,
  number,
  string,
  number,
  string,
][] = [
  [face, 1, -0.32, 0.18, 0.065, "#0e4977", 0.82, "#031232"],
  [rim, 1, -0.13, 0.05, 0.032, "#71d5ff", 0.9, "#116bb1"],
  [face, 0.97, -0.11, 0.16, 0.04, "#0b2362", 0.75, "#001736"],
  [rim, 0.962, 0.061, 0.055, 0.028, "#89cfff", 0.88, "#004995"],
  [rim, 0.9, 0.04, 0.045, 0.019, "#084581", 0.85, "#00163b"],
  [face, 0.854, 0.05, 0.062, 0.03, "#0a488b", 0.68, "#00265c"],
  [rim, 0.835, 0.108, 0.01, 0.008, "#64cdff", 0.85, "#078abb"],
  [face, 0.819, 0.12, 0.05, 0.038, "#03245a", 0.78, "#001441"],
  [tick, 1, 0.19, 0.16, 0.046, "#00aa98", 0.53, "#004e47"],
  [tick, 1, 0.36, 0.025, 0.042, "#53ffdc", 0.35, "#00ce94"],
];
function Model({ done }: Props) {
  const { gl, invalidate, scene } = useThree();
  const model = useRef<Group>(null);
  const target = useRef({ x: 0.055, y: -0.22 });
  useFrame((_, delta) => {
    if (!model.current) return;
    const r = model.current.rotation;
    // Limit the angle and only request frames while the model is settling.
    r.x = MathUtils.damp(r.x, target.current.x, 9, delta);
    r.y = MathUtils.damp(r.y, target.current.y, 9, delta);
    if (
      Math.abs(target.current.x - r.x) + Math.abs(target.current.y - r.y) >
      0.0001
    )
      invalidate();
  });
  useEffect(() => {
    const light = scene.getObjectByName("keyLight") as PointLight;
    const canvas = gl.domElement;
    const zone = canvas.closest(".art");
    function move(event: Event) {
      const e = event as PointerEvent;
      if (e.pointerType !== "mouse" || !light) return;
      const bounds = canvas.getBoundingClientRect();
      target.current.x =
        0.055 +
        MathUtils.clamp(
          (e.clientY - bounds.top) / bounds.height - 0.5,
          -0.5,
          0.5,
        ) *
          0.28;
      target.current.y =
        -0.22 +
        MathUtils.clamp(
          (e.clientX - bounds.left) / bounds.width - 0.5,
          -0.5,
          0.5,
        ) *
          0.46;
      light.position.x =
        3 +
        Math.max(
          -0.6,
          Math.min(0.6, (e.clientX - bounds.left) / bounds.width - 0.5),
        );
      invalidate();
    }
    const reset = () => {
      target.current = { x: 0.055, y: -0.22 };
      if (light) light.position.x = 3;
      invalidate();
    };
    const lost = () => done(false);
    const restored = () => {
      invalidate();
      done(true);
    };
    const frame = requestAnimationFrame(() => {
      invalidate();
      done(true);
    });
    zone?.addEventListener("pointermove", move);
    zone?.addEventListener("pointerleave", reset);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    return () => {
      cancelAnimationFrame(frame);
      zone?.removeEventListener("pointermove", move);
      zone?.removeEventListener("pointerleave", reset);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, [gl, invalidate, scene, done]);
  return (
    <group ref={model} rotation={[0.055, -0.22, -0.04]}>
      {layers.map(([shape, k, z, depth, b, color, metal, emissive], i) => (
        <mesh
          key={i}
          scale={[k, k, 1]}
          position={[0, shape === tick ? -0.07 : 0, z]}
        >
          <extrudeGeometry
            args={[
              shape,
              {
                depth,
                bevelThickness: b,
                bevelSize: b,
                bevelSegments: 6,
                curveSegments: 32,
              },
            ]}
          />
          <meshPhysicalMaterial
            color={color}
            roughness={0.19}
            metalness={metal}
            onBeforeCompile={(shader) => {
              // Vary the polished surface normal across the face so the studio reflections move with the pointer.
              shader.vertexShader =
                "varying vec3 panelPos;\n" +
                shader.vertexShader.replace(
                  "#include <begin_vertex>",
                  "#include <begin_vertex>\npanelPos=position;",
                );
              shader.fragmentShader =
                "varying vec3 panelPos;\n" +
                shader.fragmentShader.replace(
                  "#include <normal_fragment_begin>",
                  "#include <normal_fragment_begin>\nnormal=normalize(normal+vec3(panelPos.x*.33,panelPos.y*.22,0.));",
                );
            }}
            clearcoat={0.44}
            clearcoatRoughness={0.11}
            emissive={emissive}
            envMapIntensity={1.3}
          />
        </mesh>
      ))}
    </group>
  );
}
export default function Scene({ done }: Props) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 1.6]}
      gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
      camera={{ position: [0, 0, 6.5], fov: 37 }}
    >
      <Environment resolution={128}>
        <Lightformer position={[0, 4, -4]} intensity={9} scale={[10, 1, 1]} />
        <Lightformer
          position={[-4, 2, 4]}
          rotation={[0, 1, 0.6]}
          intensity={3}
          scale={[1.4, 9, 1]}
          color="#b6f9ff"
        />
        <Lightformer
          position={[4, -3, 2]}
          rotation={[0, -1, 0.7]}
          intensity={7}
          scale={[1, 9, 1]}
          color="#00ffd9"
        />
        <Lightformer
          position={[0, -4, 0]}
          rotation={[1.57, 0, 0]}
          intensity={6}
          scale={[8, 2, 1]}
          color="#55baff"
        />
      </Environment>
      <ambientLight intensity={0.55} />
      <directionalLight position={[-3, 5, 4]} intensity={2.7} />
      <pointLight
        name="keyLight"
        position={[3, 1, 2]}
        color="#20e9ff"
        intensity={25}
      />
      <Model done={done} />
    </Canvas>
  );
}
