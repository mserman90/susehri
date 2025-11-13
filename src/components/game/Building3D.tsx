import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, MeshStandardMaterial } from 'three';
import { Building, useGameStore } from '@/stores/useGameStore';
import { Text, MeshWobbleMaterial, Float } from '@react-three/drei';

interface Building3DProps {
  building: Building;
}

export const Building3D = ({ building }: Building3DProps) => {
  const groupRef = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const { selectedBuilding, selectBuilding } = useGameStore();
  const isSelected = selectedBuilding === building.id;

  useFrame((state) => {
    if (groupRef.current) {
      if (isSelected) {
        groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 2) * 0.1;
      }
      // Subtle bobbing animation for water-related buildings
      if (building.type === 'water_tower' || building.type === 'treatment_plant') {
        groupRef.current.position.y = building.position[1] + Math.sin(state.clock.elapsedTime) * 0.05;
      }
    }
  });

  const getBuildingGeometry = () => {
    const height = 1 + building.level * 0.5;
    
    switch (building.type) {
      case 'water_tower':
        return (
          <Float speed={2} rotationIntensity={0.2} floatIntensity={0.3}>
            <group>
              {/* Base platform */}
              <mesh position={[0, 0.1, 0]} castShadow>
                <cylinderGeometry args={[0.5, 0.6, 0.2, 8]} />
                <meshStandardMaterial color="#2c3e50" metalness={0.6} roughness={0.4} />
              </mesh>
              
              {/* Tower support */}
              <mesh position={[0, height / 2, 0]} castShadow>
                <cylinderGeometry args={[0.25, 0.3, height, 8]} />
                <meshStandardMaterial color="#3498db" metalness={0.4} roughness={0.5} />
              </mesh>
              
              {/* Water tank with wobble effect */}
              <mesh position={[0, height + 0.4, 0]} castShadow>
                <sphereGeometry args={[0.5, 32, 32]} />
                <MeshWobbleMaterial
                  color="#2980b9"
                  factor={0.1}
                  speed={2}
                  metalness={0.6}
                  roughness={0.3}
                />
              </mesh>
              
              {/* Top cap */}
              <mesh position={[0, height + 0.85, 0]} castShadow>
                <coneGeometry args={[0.3, 0.3, 8]} />
                <meshStandardMaterial color="#1a5490" metalness={0.7} roughness={0.3} />
              </mesh>
              
              {/* Water level indicator lights */}
              {[0, 1, 2].map((i) => (
                <mesh key={i} position={[0.45, height + 0.2 + i * 0.15, 0]}>
                  <sphereGeometry args={[0.05, 8, 8]} />
                  <meshBasicMaterial color="#00ffff" />
                </mesh>
              ))}
            </group>
          </Float>
        );
      
      case 'treatment_plant':
        return (
          <group>
            {/* Main building */}
            <mesh position={[0, 0.4, 0]} castShadow>
              <boxGeometry args={[1.2, 0.8, 1.2]} />
              <meshStandardMaterial color="#95a5a6" metalness={0.3} roughness={0.7} />
            </mesh>
            
            {/* Treatment tanks */}
            {[-0.3, 0.3].map((x, i) => (
              <group key={i}>
                <mesh position={[x, 0.9, 0]} castShadow>
                  <cylinderGeometry args={[0.25, 0.25, 0.5, 16]} />
                  <meshStandardMaterial color="#7f8c8d" metalness={0.4} roughness={0.6} />
                </mesh>
                {/* Animated water inside tanks */}
                <mesh position={[x, 0.85, 0]}>
                  <cylinderGeometry args={[0.23, 0.23, 0.3, 16]} />
                  <MeshWobbleMaterial
                    color="#3498db"
                    factor={0.2}
                    speed={3}
                    transparent
                    opacity={0.8}
                  />
                </mesh>
              </group>
            ))}
            
            {/* Pipes */}
            <mesh position={[0, 0.9, 0.4]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.08, 0.8, 8]} />
              <meshStandardMaterial color="#34495e" metalness={0.8} roughness={0.2} />
            </mesh>
            
            {/* Control panel */}
            <mesh position={[0.5, 0.5, 0]} castShadow>
              <boxGeometry args={[0.1, 0.3, 0.2]} />
              <meshStandardMaterial color="#2c3e50" metalness={0.5} roughness={0.5} />
            </mesh>
            
            {/* Status lights */}
            <mesh position={[0.55, 0.6, 0]}>
              <sphereGeometry args={[0.03, 8, 8]} />
              <meshBasicMaterial color="#00ff00" />
            </mesh>
          </group>
        );
      
      case 'pipe':
        return (
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.1, 0.1, 0.8, 8]} />
            <meshStandardMaterial color="#34495e" metalness={0.7} roughness={0.3} />
          </mesh>
        );
      
      case 'residential':
        return (
          <group>
            {/* Main building */}
            <mesh position={[0, height / 2, 0]} castShadow>
              <boxGeometry args={[0.8, height, 0.8]} />
              <meshStandardMaterial color="#e74c3c" metalness={0.1} roughness={0.8} />
            </mesh>
            
            {/* Roof */}
            <mesh position={[0, height + 0.2, 0]} castShadow>
              <coneGeometry args={[0.6, 0.4, 4]} />
              <meshStandardMaterial color="#c0392b" metalness={0.2} roughness={0.7} />
            </mesh>
            
            {/* Windows */}
            {Array.from({ length: Math.min(building.level, 3) }).map((_, floor) => (
              <group key={floor}>
                {[-0.25, 0.25].map((x, i) => (
                  <mesh key={i} position={[x, 0.3 + floor * 0.5, 0.41]}>
                    <planeGeometry args={[0.15, 0.2]} />
                    <meshBasicMaterial color="#ffffaa" />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        );
      
      case 'commercial':
        return (
          <group>
            {/* Main building - glass facade */}
            <mesh position={[0, height / 2, 0]} castShadow>
              <boxGeometry args={[0.9, height, 0.9]} />
              <meshStandardMaterial
                color="#f39c12"
                metalness={0.5}
                roughness={0.3}
                transparent
                opacity={0.9}
              />
            </mesh>
            
            {/* Glass panels */}
            {Array.from({ length: Math.min(building.level * 2, 6) }).map((_, floor) => (
              <mesh key={floor} position={[0, 0.2 + floor * 0.3, 0.46]}>
                <planeGeometry args={[0.8, 0.25]} />
                <meshStandardMaterial
                  color="#87ceeb"
                  metalness={0.8}
                  roughness={0.1}
                  transparent
                  opacity={0.6}
                />
              </mesh>
            ))}
            
            {/* Entrance */}
            <mesh position={[0, 0.15, 0.46]}>
              <planeGeometry args={[0.3, 0.3]} />
              <meshStandardMaterial color="#2c3e50" metalness={0.3} roughness={0.7} />
            </mesh>
            
            {/* Signage */}
            <mesh position={[0, height + 0.2, 0.46]}>
              <planeGeometry args={[0.6, 0.15]} />
              <meshBasicMaterial color="#ff6b6b" />
            </mesh>
          </group>
        );
      
      case 'industrial':
        return (
          <group>
            {/* Main factory building */}
            <mesh position={[0, 0.5, 0]} castShadow>
              <boxGeometry args={[1.2, 1, 1.2]} />
              <meshStandardMaterial color="#8e44ad" metalness={0.4} roughness={0.6} />
            </mesh>
            
            {/* Warehouse section */}
            <mesh position={[0.6, 0.3, 0]} castShadow>
              <boxGeometry args={[0.4, 0.6, 0.8]} />
              <meshStandardMaterial color="#7d3c98" metalness={0.3} roughness={0.7} />
            </mesh>
            
            {/* Smokestacks with smoke effect */}
            {[-0.3, 0.3].map((x, i) => (
              <group key={i}>
                <mesh position={[x, 1.5, -0.3]} castShadow>
                  <cylinderGeometry args={[0.12, 0.15, 1.2, 12]} />
                  <meshStandardMaterial color="#34495e" metalness={0.6} roughness={0.4} />
                </mesh>
                {/* Smoke particles */}
                <mesh position={[x, 2.2 + i * 0.1, -0.3]}>
                  <sphereGeometry args={[0.15, 8, 8]} />
                  <meshBasicMaterial color="#7f8c8d" transparent opacity={0.4} />
                </mesh>
              </group>
            ))}
            
            {/* Industrial tanks */}
            <mesh position={[-0.5, 0.4, 0.4]} castShadow>
              <cylinderGeometry args={[0.2, 0.2, 0.8, 16]} />
              <meshStandardMaterial color="#95a5a6" metalness={0.7} roughness={0.3} />
            </mesh>
            
            {/* Loading dock */}
            <mesh position={[0, 0.2, 0.6]}>
              <boxGeometry args={[0.6, 0.4, 0.1]} />
              <meshStandardMaterial color="#2c3e50" metalness={0.2} roughness={0.8} />
            </mesh>
            
            {/* Warning lights */}
            {[0, 1].map((i) => (
              <mesh key={i} position={[i === 0 ? -0.5 : 0.5, 1.1, 0.61]}>
                <sphereGeometry args={[0.05, 8, 8]} />
                <meshBasicMaterial color="#ff0000" />
              </mesh>
            ))}
          </group>
        );
      
      default:
        return (
          <mesh position={[0, 0.5, 0]} castShadow>
            <boxGeometry args={[0.8, 1, 0.8]} />
            <meshStandardMaterial color="#95a5a6" />
          </mesh>
        );
    }
  };

  return (
    <group
      position={building.position}
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation();
        selectBuilding(building.id);
      }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {getBuildingGeometry()}
      
      {/* Selection indicator */}
      {(isSelected || hovered) && (
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.6, 0.7, 32]} />
          <meshBasicMaterial color={isSelected ? '#00ff00' : '#ffff00'} transparent opacity={0.6} />
        </mesh>
      )}
      
      {/* Level indicator */}
      {building.level > 1 && (
        <Text
          position={[0, 2, 0]}
          fontSize={0.3}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          Lv.{building.level}
        </Text>
      )}
    </group>
  );
};
