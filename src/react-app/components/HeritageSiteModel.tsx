import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box, Text3D, Center } from '@react-three/drei';
import { Mesh } from 'three';
import { HeritageSite } from '@/shared/types';

interface HeritageSiteModelProps {
  site: HeritageSite;
}

export default function HeritageSiteModel({ site }: HeritageSiteModelProps) {
  const meshRef = useRef<Mesh>(null);

  // Simple floating animation
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  // For now, create a simple architectural representation
  // In production, this would load actual 3D models
  return (
    <group>
      {/* Main structure - representing ancient architecture */}
      <group ref={meshRef}>
        {/* Base platform */}
        <Box
          position={[0, -0.5, 0]}
          args={[20, 1, 15]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#d4af37" roughness={0.8} />
        </Box>
        
        {/* Main building */}
        <Box
          position={[0, 2, 0]}
          args={[12, 4, 8]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#cd853f" roughness={0.7} />
        </Box>
        
        {/* Columns */}
        {[-4, -2, 0, 2, 4].map((x, i) => (
          <Box
            key={i}
            position={[x, 3, 4.5]}
            args={[0.5, 6, 0.5]}
            castShadow
          >
            <meshStandardMaterial color="#f4e4bc" roughness={0.6} />
          </Box>
        ))}
        
        {/* Roof */}
        <Box
          position={[0, 5, 0]}
          args={[14, 0.5, 10]}
          castShadow
        >
          <meshStandardMaterial color="#8b4513" roughness={0.9} />
        </Box>
        
        {/* Decorative elements */}
        <Box
          position={[0, 5.5, 0]}
          args={[2, 1, 2]}
          castShadow
        >
          <meshStandardMaterial color="#daa520" roughness={0.3} metalness={0.7} />
        </Box>
      </group>
      
      {/* Site name label */}
      <Center position={[0, 8, 0]}>
        <Text3D
          font="/fonts/Inter_Bold.json"
          size={0.8}
          height={0.1}
          curveSegments={12}
        >
          {site.name}
          <meshStandardMaterial color="#b8860b" />
        </Text3D>
      </Center>
    </group>
  );
}
