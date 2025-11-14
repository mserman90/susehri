import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sky, Grid, Environment, PerspectiveCamera, Cloud } from '@react-three/drei';
import { Suspense } from 'react';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { CityGrid } from './CityGrid';
import { WaterEffects } from './WaterEffects';
import { WeatherEffects } from './WeatherEffects';

export const Scene3D = () => {
  return (
    <div className="w-full h-full">
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[20, 20, 20]} fov={50} />
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={10}
          maxDistance={50}
          maxPolarAngle={Math.PI / 2.5}
        />
        
        <Suspense fallback={null}>
          <Sky
            sunPosition={[100, 20, 100]}
            turbidity={8}
            rayleigh={2}
            mieCoefficient={0.005}
            mieDirectionalG={0.8}
          />
          <Environment preset="sunset" />
          
          {/* Enhanced Lighting */}
          <ambientLight intensity={0.4} />
          <directionalLight
            position={[15, 25, 10]}
            intensity={1.5}
            castShadow
            shadow-mapSize-width={4096}
            shadow-mapSize-height={4096}
            shadow-camera-far={80}
            shadow-camera-left={-30}
            shadow-camera-right={30}
            shadow-camera-top={30}
            shadow-camera-bottom={-30}
            shadow-bias={-0.0001}
          />
          <hemisphereLight intensity={0.4} groundColor="#567d46" />
          <pointLight position={[0, 10, 0]} intensity={0.5} color="#87ceeb" distance={20} />
          
          {/* Atmospheric clouds */}
          <Cloud
            position={[10, 8, -10]}
            speed={0.2}
            opacity={0.3}
            segments={20}
            bounds={[20, 5, 20]}
          />
          <Cloud
            position={[-15, 12, 5]}
            speed={0.15}
            opacity={0.25}
            segments={15}
            bounds={[15, 4, 15]}
          />
          
          {/* Enhanced Ground with terrain variation */}
          <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}>
            <planeGeometry args={[100, 100, 50, 50]} />
            <meshStandardMaterial
              color="#4a7c59"
              metalness={0.1}
              roughness={0.9}
            />
          </mesh>
          
          <Grid
            args={[100, 100]}
            cellSize={1}
            cellThickness={0.5}
            cellColor="#6fa"
            sectionSize={5}
            sectionThickness={1}
            sectionColor="#4a8"
            fadeDistance={50}
            fadeStrength={1}
            followCamera={false}
            position={[0, 0.01, 0]}
          />
          
          <CityGrid />
          <WaterEffects />
          <WeatherEffects />
          
          {/* Post-processing effects */}
          <EffectComposer>
            <Bloom
              intensity={0.5}
              luminanceThreshold={0.9}
              luminanceSmoothing={0.9}
            />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </div>
  );
};
