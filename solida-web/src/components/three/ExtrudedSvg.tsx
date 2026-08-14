import { useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import { SVGLoader } from "three-stdlib";
import * as THREE from "three";

interface ExtrudedSvgProps {
  svgPath: string;
  /** Diagonale visée après normalisation, en unités de scène. */
  targetSize?: number;
  depth?: number;
  metalness?: number;
  roughness?: number;
}

/**
 * Charge un SVG et l'extrude en volume.
 *
 * Permet de fabriquer des objets 3D à partir de simples fichiers
 * vectoriels, sans passer par un outil de modélisation ni embarquer de
 * `.glb`. Contrainte : le SVG doit être composé de formes **pleines**.
 * Un `stroke` sans `fill` ne produit aucune géométrie.
 */
const ExtrudedSvg = ({
  svgPath,
  targetSize = 2.6,
  depth = 8,
  metalness = 0.35,
  roughness = 0.35,
}: ExtrudedSvgProps) => {
  const data = useLoader(SVGLoader, svgPath);

  const { parts, center, fitScale } = useMemo(() => {
    const settings: THREE.ExtrudeGeometryOptions = {
      depth,
      bevelEnabled: true,
      bevelThickness: depth * 0.2,
      bevelSize: depth * 0.14,
      bevelSegments: 3,
      curveSegments: 18,
    };

    const built: { geometry: THREE.ExtrudeGeometry; color: THREE.Color }[] = [];
    const bounds = new THREE.Box3();

    for (const path of data.paths) {
      // createShapes applique la règle de remplissage : les sous-tracés
      // intérieurs deviennent des trous, pas des formes pleines.
      for (const shape of SVGLoader.createShapes(path)) {
        const geometry = new THREE.ExtrudeGeometry(shape, settings);
        geometry.computeBoundingBox();
        if (geometry.boundingBox) bounds.union(geometry.boundingBox);

        built.push({
          geometry,
          color: path.color ?? new THREE.Color("#2F6EA8"),
        });
      }
    }

    const mid = new THREE.Vector3();
    const size = new THREE.Vector3();
    bounds.getCenter(mid);
    bounds.getSize(size);

    const largest = Math.max(size.x, size.y) || 1;

    return { parts: built, center: mid, fitScale: targetSize / largest };
  }, [data, targetSize, depth]);

  return (
    // Demi-tour sur X plutôt qu'une échelle négative : l'axe Y du SVG
    // descend, celui de Three monte. Un miroir inverserait le sens des
    // faces et casserait l'éclairage.
    <group scale={fitScale} rotation={[Math.PI, 0, 0]}>
      <group position={[-center.x, -center.y, -center.z]}>
        {parts.map((part, index) => (
          <mesh
            key={index}
            geometry={part.geometry}
            // Décalage infime en profondeur : deux formes déclarées au
            // même Z scintilleraient là où elles se recouvrent.
            position={[0, 0, index * 0.02]}
            castShadow
          >
            <meshStandardMaterial
              color={part.color}
              metalness={metalness}
              roughness={roughness}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};

export default ExtrudedSvg;
