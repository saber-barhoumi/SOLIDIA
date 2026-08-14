import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ParticlesProps {
  count?: number;
}

/**
 * Poussière lumineuse qui retombe lentement autour de la scène.
 * Mise à jour une frame sur deux : à 50 particules l'œil ne voit pas
 * la différence et on rend la moitié du travail au GPU.
 */
const Particles = ({ count = 50 }: ParticlesProps) => {
  const pointsRef = useRef<THREE.Points>(null);
  const frame = useRef(0);

  const speeds = useMemo(
    () => Array.from({ length: count }, () => 0.005 + Math.random() * 0.001),
    [count],
  );

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 10;
      arr[i * 3 + 1] = Math.random() * 10 + 5;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return arr;
  }, [count]);

  useFrame(() => {
    frame.current += 1;
    if (frame.current % 2 !== 0) return;
    if (!pointsRef.current) return;

    const attr = pointsRef.current.geometry.attributes.position;
    const pos = attr.array as Float32Array;

    for (let i = 0; i < count; i++) {
      let y = pos[i * 3 + 1] - speeds[i];
      if (y < -2) y = Math.random() * 10 + 5;
      pos[i * 3 + 1] = y;
    }

    attr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      {/* Bleu de marque et non blanc cassé : sur fond clair, des
          particules pâles sont purement et simplement invisibles. */}
      <pointsMaterial
        color="#2F6EA8"
        size={0.055}
        transparent
        opacity={0.5}
        depthWrite={false}
      />
    </points>
  );
};

export default Particles;
