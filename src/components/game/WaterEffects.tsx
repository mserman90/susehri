import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Line } from '@react-three/drei';
import { useGameStore } from '@/stores/useGameStore';
import { WaterParticles } from './WaterParticles';

export const WaterEffects = () => {
  const { buildings } = useGameStore();
  
  // Get water towers and buildings with water demand
  const waterTowers = buildings.filter(b => b.type === 'water_tower');
  const waterConsumers = buildings.filter(b => b.waterDemand && b.waterDemand > 0);
  
  // Create water connections
  const connections = useMemo(() => {
    const result: Array<{ tower: typeof waterTowers[0], consumer: typeof waterConsumers[0], distance: number }> = [];
    
    waterTowers.forEach((tower) => {
      waterConsumers.forEach((consumer) => {
        const distance = Math.sqrt(
          Math.pow(tower.position[0] - consumer.position[0], 2) +
          Math.pow(tower.position[2] - consumer.position[2], 2)
        );
        
        // Only show connections within reasonable distance
        if (distance < 8) {
          result.push({ tower, consumer, distance });
        }
      });
    });
    
    return result;
  }, [waterTowers, waterConsumers]);

  return (
    <group>
      {/* Animated water flow pipes */}
      {connections.map(({ tower, consumer }, index) => {
        const curvePoints = [];
        const segments = 20;
        
        // Create a curved path for the water flow
        for (let i = 0; i <= segments; i++) {
          const t = i / segments;
          const x = tower.position[0] + (consumer.position[0] - tower.position[0]) * t;
          const z = tower.position[2] + (consumer.position[2] - tower.position[2]) * t;
          const y = 0.3 + Math.sin(t * Math.PI) * 0.4; // Arc effect
          curvePoints.push(new THREE.Vector3(x, y, z));
        }
        
        return (
          <group key={`${tower.id}-${consumer.id}-${index}`}>
            {/* Pipe line */}
            <Line
              points={curvePoints}
              color="#2980b9"
              lineWidth={3}
              transparent
              opacity={0.6}
            />
            
            {/* Glowing inner water flow */}
            <Line
              points={curvePoints}
              color="#5dade2"
              lineWidth={1.5}
              transparent
              opacity={0.9}
            />
            
            {/* Animated water particles */}
            <WaterParticles
              start={[tower.position[0], 1, tower.position[2]]}
              end={[consumer.position[0], 1, consumer.position[2]]}
              particleCount={15}
            />
          </group>
        );
      })}
      
      {/* Ambient water droplets around water towers */}
      {waterTowers.map((tower) => (
        <AmbientWaterDroplets key={tower.id} position={tower.position} />
      ))}
    </group>
  );
};

// Ambient water droplets component
const AmbientWaterDroplets = ({ position }: { position: [number, number, number] }) => {
  const pointsRef = useRef<THREE.Points>(null);
  
  const particles = useMemo(() => {
    const count = 30;
    const positions = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 0.5 + Math.random() * 0.5;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.random() * 2;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    
    return positions;
  }, []);
  
  useFrame((state) => {
    if (pointsRef.current) {
      const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
      
      for (let i = 0; i < 30; i++) {
        positions[i * 3 + 1] -= 0.01; // Fall down
        
        // Reset to top when reaching bottom
        if (positions[i * 3 + 1] < 0) {
          positions[i * 3 + 1] = 2 + Math.random();
        }
      }
      
      pointsRef.current.geometry.attributes.position.needsUpdate = true;
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });
  
  return (
    <points ref={pointsRef} position={position}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={30}
          array={particles}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        color="#3498db"
        transparent
        opacity={0.6}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
};
