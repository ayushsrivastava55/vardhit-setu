import { useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Box } from '@react-three/drei';
import { Mesh } from 'three';
import { SiteArtifact } from '@/shared/types';
import { useHeritageStore } from '@/react-app/store/heritage';

interface ArtifactsProps {
  artifacts: SiteArtifact[];
}

function Artifact({ artifact, index }: { artifact: SiteArtifact; index: number }) {
  const meshRef = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const { setSelectedArtifact, selectedArtifact } = useHeritageStore();
  
  const isSelected = selectedArtifact?.id === artifact.id;
  
  useFrame((state) => {
    if (meshRef.current && hovered) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    }
  });

  const position: [number, number, number] = [
    artifact.position_x || (Math.cos(index * 1.5 + Math.PI) * 6),
    artifact.position_y || 1,
    artifact.position_z || (Math.sin(index * 1.5 + Math.PI) * 6)
  ];

  const scale = artifact.scale_factor || 1;

  return (
    <group position={position}>
      <Box
        ref={meshRef}
        args={[scale, scale * 1.5, scale * 0.8]}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={() => artifact.is_interactive && setSelectedArtifact(artifact)}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={isSelected ? "#cd853f" : hovered ? "#daa520" : "#d4af37"}
          roughness={0.4}
          metalness={0.6}
          emissive={isSelected ? "#8b4513" : hovered ? "#b8860b" : "#000000"}
          emissiveIntensity={0.1}
        />
      </Box>
      
      {/* Interaction indicator */}
      {artifact.is_interactive && (
        <Box
          position={[0, scale * 1.2, 0]}
          args={[0.2, 0.2, 0.2]}
        >
          <meshBasicMaterial
            color="#00ff00"
            transparent
            opacity={hovered ? 0.8 : 0.4}
          />
        </Box>
      )}
      
      {/* Artifact information */}
      {(hovered || isSelected) && (
        <Html position={[0, scale * 2, 0]} center>
          <div className="bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg max-w-xs border border-amber-200">
            <h4 className="font-bold text-amber-900 text-sm mb-1">
              {artifact.name}
            </h4>
            {artifact.description && (
              <p className="text-amber-700 text-xs leading-relaxed">
                {artifact.description.substring(0, 120)}
                {artifact.description.length > 120 && '...'}
              </p>
            )}
            {artifact.is_interactive && (
              <button
                onClick={() => setSelectedArtifact(artifact)}
                className="mt-2 bg-amber-600 hover:bg-amber-700 text-white text-xs px-2 py-1 rounded transition-colors"
              >
                Examine
              </button>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}

export default function Artifacts({ artifacts }: ArtifactsProps) {
  return (
    <group>
      {artifacts.map((artifact, index) => (
        <Artifact key={artifact.id} artifact={artifact} index={index} />
      ))}
    </group>
  );
}
