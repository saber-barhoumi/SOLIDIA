import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Float, OrbitControls } from "@react-three/drei";
import ExtrudedSvg from "./ExtrudedSvg";
import useInViewport from "@/hooks/useInViewport";
import type { GuaranteeItem } from "@/types";

/**
 * Icône de garantie en volume, extrudée depuis son SVG.
 *
 * Cinq de ces canvas cohabitent sur la page : chacun est gelé tant
 * qu'il n'approche pas du viewport, sinon ils rendent tous en boucle
 * pendant toute la lecture de la page.
 */
const GuaranteeIcon3D = ({ guarantee }: { guarantee: GuaranteeItem }) => {
  const { ref, inViewport } = useInViewport<HTMLDivElement>();

  return (
    <div ref={ref} className="w-full h-full">
      <Canvas
        dpr={[1, 1.5]}
        // Voir HeroScene : `demand` laisse une image rendue, `never` non.
        frameloop={inViewport ? "always" : "demand"}
        camera={{ position: [0, 0, 6], fov: 42 }}
      >
        <ambientLight intensity={0.55} />
        <directionalLight position={[5, 5, 5]} intensity={1.2} />
        <directionalLight position={[-4, -2, 3]} intensity={0.5} color="#E2825D" />

        <OrbitControls enableZoom={false} enablePan={false} />

        <Suspense fallback={null}>
          <Float speed={2.5} rotationIntensity={0.35} floatIntensity={0.6}>
            <group scale={guarantee.scale} rotation={guarantee.rotation}>
              <ExtrudedSvg svgPath={guarantee.svgPath} />
            </group>
          </Float>
        </Suspense>
      </Canvas>
    </div>
  );
};

export default GuaranteeIcon3D;
