import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh } from 'three';
import { useGameStore } from '@/stores/useGameStore';

export const WaterEffects = () => {
  const meshRef = useRef<Mesh>(null);
  const { buildings } = useGameStore();
  
  // Animate water flow between buildings
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });

  // Get water towers and buildings with water demand
  const waterTowers = buildings.filter(b => b.type === 'water_tower');
  const waterConsumers = buildings.filter(b => b.waterDemand && b.waterDemand > 0);

  return (
    <group>
      {/* Water flow lines */}
      {waterTowers.map((tower) =>
        waterConsumers.map((consumer) => {
          const distance = Math.sqrt(
            Math.pow(tower.position[0] - consumer.position[0], 2) +
            Math.pow(tower.position[2] - consumer.position[2], 2)
          );
          
          // Only show connections within reasonable distance
          if (distance < 5) {
            return (
              <line key={`${tower.id}-${consumer.id}`}>
                <bufferGeometry>
                  <bufferAttribute
                    attach="attributes-position"
                    count={2}
                    array={new Float32Array([
                      tower.position[0], 1, tower.position[2],
                      consumer.position[0], 1, consumer.position[2],
                    ])}
                    itemSize={3}
                  />
                </bufferGeometry>
                <lineBasicMaterial color="#3498db" linewidth={2} transparent opacity={0.3} />
              </line>
            );
          }
          return null;
        })
      )}
    </group>
  );
};
