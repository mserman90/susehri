import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

interface WaterParticlesProps {
  start: [number, number, number];
  end: [number, number, number];
  particleCount?: number;
}

export const WaterParticles = ({ start, end, particleCount = 20 }: WaterParticlesProps) => {
  const pointsRef = useRef<THREE.Points>(null);
  
  const particles = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount);
    
    for (let i = 0; i < particleCount; i++) {
      const t = i / particleCount;
      positions[i * 3] = start[0] + (end[0] - start[0]) * t;
      positions[i * 3 + 1] = start[1] + (end[1] - start[1]) * t + Math.random() * 0.2;
      positions[i * 3 + 2] = start[2] + (end[2] - start[2]) * t;
      velocities[i] = t;
    }
    
    return { positions, velocities };
  }, [start, end, particleCount]);
  
  useFrame((state) => {
    if (pointsRef.current) {
      const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
      
      for (let i = 0; i < particleCount; i++) {
        const t = (particles.velocities[i] + state.clock.elapsedTime * 0.5) % 1;
        
        positions[i * 3] = start[0] + (end[0] - start[0]) * t;
        positions[i * 3 + 1] = start[1] + (end[1] - start[1]) * t + Math.sin(t * Math.PI * 4) * 0.3;
        positions[i * 3 + 2] = start[2] + (end[2] - start[2]) * t;
      }
      
      pointsRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });
  
  return (
    <Points ref={pointsRef} positions={particles.positions} stride={3}>
      <PointMaterial
        transparent
        color="#3498db"
        size={0.08}
        sizeAttenuation
        depthWrite={false}
        opacity={0.8}
      />
    </Points>
  );
};
