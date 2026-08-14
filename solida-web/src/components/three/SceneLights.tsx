import * as THREE from "three";
import { useMemo } from "react";

/**
 * Éclairage de la scène du héros.
 *
 * Strictement limité à la palette du dossier de conception : bleu de
 * marque, terracotta, et un blanc légèrement bleuté. Le gabarit
 * d'origine éclairait sa scène en violet et cyan — c'est ce qui
 * donnait à la page son aspect « démo technique » plutôt
 * qu'« assureur ».
 *
 * La terracotta n'est utilisée qu'en contre-jour, sur une seule
 * source : c'est un accent, il perd tout son poids s'il baigne
 * l'ensemble de la scène.
 */
const SceneLights = () => {
  // RectAreaLight est un objet Three natif : on le mémorise pour ne pas
  // en reconstruire un à chaque rendu React.
  const rectLight = useMemo(
    () => new THREE.RectAreaLight("#2F6EA8", 6, 7, 5),
    [],
  );

  return (
    <>
      {/* Ambiante généreuse : sur fond clair, des ombres trop creusées
          donnent un objet sale plutôt que contrasté. */}
      <ambientLight intensity={0.95} color="#FFFFFF" />

      {/* Clé principale, en haut à droite */}
      <directionalLight position={[6, 6, 8]} intensity={1.9} color="#FFFFFF" />

      {/* Remplissage bleu de marque, côté opposé */}
      <directionalLight position={[-7, 2, 5]} intensity={0.7} color="#5B9BD5" />

      {/* Touche terracotta rasante — assez pour réchauffer une arête,
          pas pour teindre l'objet entier. */}
      <directionalLight position={[-4, -3, -5]} intensity={0.6} color="#C1502E" />

      {/* Nappe bleue qui adoucit les faces extrudées */}
      <primitive
        object={rectLight}
        position={[2, 3, 6]}
        rotation={[-Math.PI / 8, 0, 0]}
        intensity={3}
      />
    </>
  );
};

export default SceneLights;
