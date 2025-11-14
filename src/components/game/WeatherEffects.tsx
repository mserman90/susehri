import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '@/stores/useGameStore';
import * as THREE from 'three';

export const WeatherEffects = () => {
  const weather = useGameStore(state => state.weather);
  const rainRef = useRef<THREE.Points>(null);
  const stormRef = useRef<THREE.Points>(null);
  
  // Rain particles
  const rainParticles = useMemo(() => {
    const count = weather === 'rain' ? 1000 : weather === 'storm' ? 2000 : 0;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count);
    
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 50;
      positions[i * 3 + 1] = Math.random() * 30 + 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 50;
      velocities[i] = weather === 'storm' ? 0.3 + Math.random() * 0.3 : 0.2 + Math.random() * 0.2;
    }
    
    return { positions, velocities, count };
  }, [weather]);
  
  // Animate rain
  useFrame(() => {
    if (rainRef.current && (weather === 'rain' || weather === 'storm')) {
      const positions = rainRef.current.geometry.attributes.position.array as Float32Array;
      
      for (let i = 0; i < rainParticles.count; i++) {
        positions[i * 3 + 1] -= rainParticles.velocities[i];
        
        // Reset particle when it hits the ground
        if (positions[i * 3 + 1] < 0) {
          positions[i * 3 + 1] = 30 + Math.random() * 10;
        }
      }
      
      rainRef.current.geometry.attributes.position.needsUpdate = true;
    }
    
    if (stormRef.current && weather === 'storm') {
      stormRef.current.rotation.y += 0.001;
    }
  });
  
  return (
    <group>
      {/* Rain/Storm particles */}
      {(weather === 'rain' || weather === 'storm') && (
        <points ref={rainRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={rainParticles.count}
              array={rainParticles.positions}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial
            size={weather === 'storm' ? 0.15 : 0.1}
            color={weather === 'storm' ? '#aaaaff' : '#87ceeb'}
            transparent
            opacity={weather === 'storm' ? 0.8 : 0.6}
            sizeAttenuation
          />
        </points>
      )}
      
      {/* Storm effects - darker atmosphere and lightning flashes */}
      {weather === 'storm' && (
        <>
          <ambientLight intensity={0.2} />
          <fog attach="fog" args={['#334455', 10, 60]} />
          
          {/* Storm clouds effect */}
          <points ref={stormRef} position={[0, 20, 0]}>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={500}
                array={new Float32Array(
                  Array.from({ length: 500 * 3 }, (_, i) => {
                    const angle = (i / 3) * 0.1;
                    const radius = 15 + Math.random() * 10;
                    if (i % 3 === 0) return Math.cos(angle) * radius;
                    if (i % 3 === 1) return Math.random() * 5;
                    return Math.sin(angle) * radius;
                  })
                )}
                itemSize={3}
              />
            </bufferGeometry>
            <pointsMaterial
              size={0.5}
              color="#334455"
              transparent
              opacity={0.6}
              sizeAttenuation
            />
          </points>
        </>
      )}
      
      {/* Drought effect - hazy atmosphere */}
      {weather === 'drought' && (
        <>
          <fog attach="fog" args={['#f0e68c', 20, 80]} />
          <ambientLight intensity={0.6} color="#ffebcd" />
        </>
      )}
    </group>
  );
};
