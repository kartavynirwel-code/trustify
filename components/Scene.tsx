import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Environment, Lightformer } from "@react-three/drei";
import { useRef, useEffect } from "react";
import { Group, Shape, Path } from "three";
type Props = {
  done: (b: boolean) => void;
  turn: React.RefObject<{ yaw: number; pitch: number; drag: boolean }>;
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
function Model({ done, turn }: Props) {
  const ref = useRef<Group>(null);
  useEffect(() => {
    const frame = requestAnimationFrame(() => done(true));
    return () => cancelAnimationFrame(frame);
  }, [done]);
  useFrame(({ pointer, clock }, delta) => {
    if (ref.current) {
      const r = ref.current.rotation,
        t = clock.elapsedTime;
      const { yaw, pitch, drag } = turn.current;
      const ease = 1 - Math.exp(-delta * (drag ? 25 : 7));
      const x = drag ? 0 : pointer.x * 0.23,
        y = drag ? 0 : pointer.y * 0.18;
      r.y += (-0.32 + yaw + x + Math.sin(t * 0.8) * 0.19 - r.y) * ease;
      r.x += (0.075 + pitch - y - r.x) * ease;
    }
  });
  return (
    <Float speed={2.2} rotationIntensity={0.35} floatIntensity={1.05}>
      <group ref={ref} rotation={[0.075, -0.42, -0.09]}>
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
    </Float>
  );
}
export default function Scene({ done, turn }: Props) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      gl={{ alpha: true, antialias: true }}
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
      <pointLight position={[3, 1, 2]} color="#20e9ff" intensity={25} />
      <Model done={done} turn={turn} />
    </Canvas>
  );
}
