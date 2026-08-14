import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import ExtrudedSvg from "./ExtrudedSvg";
import SceneLights from "./SceneLights";
import Particles from "./Particles";
import useInViewport from "@/hooks/useInViewport";

/** Rotation lente et continue, interrompue dès que l'on saisit la scène. */
const SlowSpin = ({ children }: { children: React.ReactNode }) => {
  const group = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.18;
  });

  return <group ref={group}>{children}</group>;
};

/**
 * Scène du héros : un véhicule dans un bouclier, tous deux extrudés
 * depuis des SVG.
 *
 * Remplace la pièce d'habitation du gabarit d'origine (bureau, chaise,
 * rideaux), hors sujet pour une compagnie d'assurance automobile. Comme
 * aucun modèle 3D de voiture n'était disponible, les objets sont
 * fabriqués à partir de fichiers vectoriels — voir ExtrudedSvg.
 */
const HeroScene = () => {
  const { ref, inViewport } = useInViewport<HTMLDivElement>("200px");

  return (
    <div ref={ref} className="w-full h-full">
      <Canvas
        dpr={[1, 1.5]}
        // `demand` et non `never` hors écran : `never` empêche jusqu'au
        // rendu initial et laisse un canvas vide. `demand` rend une
        // image puis se tait, ce qui libère le fil principal pendant le
        // défilement sans rien sacrifier à l'affichage.
        frameloop={inViewport ? "always" : "demand"}
        performance={{ min: 0.5 }}
        camera={{ position: [0, 0.4, 11], fov: 40 }}
      >
        <SceneLights />

        {inViewport && <Particles count={40} />}

        <OrbitControls
          enablePan={false}
          enableZoom={false}
          enableRotate
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.8}
        />

        <Suspense fallback={null}>
          <Float speed={1.6} rotationIntensity={0.18} floatIntensity={0.5}>
            <SlowSpin>
              {/* Bouclier en retrait, légèrement plus grand */}
              <group position={[0, 0, -1.4]}>
                <ExtrudedSvg
                  svgPath="/icons/hero/shield-ring.svg"
                  targetSize={6.4}
                  depth={6}
                  metalness={0.5}
                  roughness={0.45}
                />
              </group>

              {/* Véhicule au premier plan */}
              <group position={[0, -0.15, 0.9]}>
                <ExtrudedSvg
                  svgPath="/icons/hero/car-side.svg"
                  targetSize={5}
                  depth={14}
                  metalness={0.42}
                  roughness={0.3}
                />
              </group>
            </SlowSpin>
          </Float>
        </Suspense>
      </Canvas>
    </div>
  );
};

export default HeroScene;
