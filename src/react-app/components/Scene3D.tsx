import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sky, Environment, Grid } from '@react-three/drei';
import { Suspense } from 'react';
import { useHeritageStore } from '@/react-app/store/heritage';
import HeritageSiteModel from './HeritageSiteModel';
import StoryPoints from './StoryPoints';
import Artifacts from './Artifacts';
import LoadingIndicator from './LoadingIndicator';

interface Scene3DProps {
  className?: string;
}

export default function Scene3D({ className = '' }: Scene3DProps) {
  const { currentExploration, isVRMode, cameraPosition } = useHeritageStore();

  if (!currentExploration) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-b from-amber-50 to-orange-100 ${className}`}>
        <div className="text-center p-8">
          <h3 className="text-2xl font-bold text-amber-900 mb-4">
            Select a Heritage Site to Explore
          </h3>
          <p className="text-amber-700">
            Choose from our collection of historically reconstructed Indian heritage sites
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <Canvas
        camera={{ position: cameraPosition, fov: 75 }}
        gl={{ antialias: true, alpha: false }}
        shadows
      >
        <Suspense fallback={<LoadingIndicator />}>
          {/* Lighting */}
          <ambientLight intensity={0.4} />
          <directionalLight
            position={[10, 10, 5]}
            intensity={1}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
          
          {/* Environment */}
          <Sky
            distance={450000}
            sunPosition={[0, 1, 0]}
            inclination={0}
            azimuth={0.25}
            turbidity={8}
            rayleigh={6}
            mieCoefficient={0.005}
            mieDirectionalG={0.8}
          />
          
          <Environment preset="sunset" />
          
          {/* Ground grid */}
          <Grid
            position={[0, -0.01, 0]}
            args={[100, 100]}
            cellSize={2}
            cellThickness={0.5}
            cellColor="#d4af37"
            sectionSize={10}
            sectionThickness={1}
            sectionColor="#b8860b"
            fadeDistance={50}
            fadeStrength={1}
            followCamera={false}
            infiniteGrid={true}
          />
          
          {/* Heritage site model */}
          <HeritageSiteModel site={currentExploration.site} />
          
          {/* Story points */}
          <StoryPoints stories={currentExploration.stories} />
          
          {/* Artifacts */}
          <Artifacts artifacts={currentExploration.artifacts} />
          
          {/* Controls */}
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            maxDistance={50}
            minDistance={1}
            maxPolarAngle={Math.PI / 2}
          />
        </Suspense>
      </Canvas>
      
      {/* VR Toggle Button */}
      <button
        onClick={() => useHeritageStore.getState().toggleVRMode()}
        className="absolute bottom-4 right-4 bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-lg shadow-lg transition-colors"
      >
        {isVRMode ? 'Exit VR' : 'Enter VR'}
      </button>
    </div>
  );
}
