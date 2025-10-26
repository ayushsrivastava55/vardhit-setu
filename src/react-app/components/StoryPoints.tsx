import { useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Sphere } from '@react-three/drei';
import { useRef } from 'react';
import { Mesh } from 'three';
import { SiteStory } from '@/shared/types';
import { useHeritageStore } from '@/react-app/store/heritage';

interface StoryPointsProps {
  stories: SiteStory[];
}

function StoryPoint({ story, index }: { story: SiteStory; index: number }) {
  const meshRef = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const { setSelectedStory, selectedStory } = useHeritageStore();
  
  const isSelected = selectedStory?.id === story.id;
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = (story.position_y || 3) + Math.sin(state.clock.elapsedTime + index) * 0.2;
    }
  });

  const position: [number, number, number] = [
    story.position_x || (Math.cos(index * 2) * 8),
    story.position_y || 3,
    story.position_z || (Math.sin(index * 2) * 8)
  ];

  return (
    <group position={position}>
      <Sphere
        ref={meshRef}
        args={[0.3, 16, 16]}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={() => setSelectedStory(story)}
      >
        <meshStandardMaterial
          color={isSelected ? "#ff6b35" : hovered ? "#ffa500" : "#daa520"}
          emissive={isSelected ? "#ff4500" : hovered ? "#ff8c00" : "#b8860b"}
          emissiveIntensity={0.3}
          transparent
          opacity={0.8}
        />
      </Sphere>
      
      {/* Glowing ring effect */}
      <Sphere args={[0.4, 16, 16]}>
        <meshBasicMaterial
          color="#ffd700"
          transparent
          opacity={hovered || isSelected ? 0.2 : 0.1}
          wireframe
        />
      </Sphere>
      
      {/* Story tooltip */}
      {(hovered || isSelected) && (
        <Html position={[0, 0.8, 0]} center>
          <div className="bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg max-w-xs border border-amber-200">
            <h4 className="font-bold text-amber-900 text-sm mb-1">
              {story.title}
            </h4>
            {story.content && (
              <p className="text-amber-700 text-xs leading-relaxed">
                {story.content.substring(0, 100)}
                {story.content.length > 100 && '...'}
              </p>
            )}
            <button
              onClick={() => setSelectedStory(story)}
              className="mt-2 bg-amber-600 hover:bg-amber-700 text-white text-xs px-2 py-1 rounded transition-colors"
            >
              Learn More
            </button>
          </div>
        </Html>
      )}
    </group>
  );
}

export default function StoryPoints({ stories }: StoryPointsProps) {
  return (
    <group>
      {stories.filter(story => story.is_active).map((story, index) => (
        <StoryPoint key={story.id} story={story} index={index} />
      ))}
    </group>
  );
}
