import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';
import { Building, useGameStore } from '@/stores/useGameStore';
import { Text } from '@react-three/drei';

interface Building3DProps {
  building: Building;
}

export const Building3D = ({ building }: Building3DProps) => {
  const groupRef = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const { selectedBuilding, selectBuilding } = useGameStore();
  const isSelected = selectedBuilding === building.id;

  useFrame((state) => {
    if (groupRef.current && isSelected) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 2) * 0.1;
    }
  });

  const getBuildingGeometry = () => {
    const height = 1 + building.level * 0.5;
    
    switch (building.type) {
      case 'water_tower':
        return (
          <group>
            <mesh position={[0, height / 2, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.3, height, 8]} />
              <meshStandardMaterial color="#3498db" metalness={0.3} roughness={0.6} />
            </mesh>
            <mesh position={[0, height + 0.3, 0]} castShadow>
              <sphereGeometry args={[0.4, 16, 16]} />
              <meshStandardMaterial color="#2980b9" metalness={0.5} roughness={0.4} />
            </mesh>
          </group>
        );
      
      case 'treatment_plant':
        return (
          <group>
            <mesh position={[0, 0.3, 0]} castShadow>
              <boxGeometry args={[1, 0.6, 1]} />
              <meshStandardMaterial color="#95a5a6" metalness={0.2} roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.8, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.3, 0.4, 8]} />
              <meshStandardMaterial color="#7f8c8d" metalness={0.3} roughness={0.7} />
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
          <mesh position={[0, height / 2, 0]} castShadow>
            <boxGeometry args={[0.7, height, 0.7]} />
            <meshStandardMaterial color="#e74c3c" metalness={0.1} roughness={0.9} />
          </mesh>
        );
      
      case 'commercial':
        return (
          <mesh position={[0, height / 2, 0]} castShadow>
            <boxGeometry args={[0.8, height, 0.8]} />
            <meshStandardMaterial color="#f39c12" metalness={0.2} roughness={0.8} />
          </mesh>
        );
      
      case 'industrial':
        return (
          <group>
            <mesh position={[0, 0.4, 0]} castShadow>
              <boxGeometry args={[1, 0.8, 1]} />
              <meshStandardMaterial color="#8e44ad" metalness={0.3} roughness={0.7} />
            </mesh>
            <mesh position={[-0.3, 1.2, -0.3]} castShadow>
              <cylinderGeometry args={[0.1, 0.1, 0.8, 8]} />
              <meshStandardMaterial color="#9b59b6" metalness={0.4} roughness={0.6} />
            </mesh>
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
