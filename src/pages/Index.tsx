import { useEffect } from 'react';
import { useGameStore } from '@/stores/useGameStore';
import { useSoundStore } from '@/stores/useSoundStore';
import { Scene3D } from '@/components/game/Scene3D';
import { GameUI } from '@/components/game/GameUI';
import { MenuScreen } from '@/components/game/MenuScreen';
import { GameOverScreen } from '@/components/game/GameOverScreen';
import { TutorialOverlay } from '@/components/game/TutorialOverlay';

const Index = () => {
  const { phase, updateResources } = useGameStore();
  const { initSounds, playSound, stopSound } = useSoundStore();
  
  // Initialize sounds on mount
  useEffect(() => {
    initSounds();
  }, [initSounds]);

  // Handle background music and ambient sounds based on game phase
  useEffect(() => {
    if (phase === 'playing') {
      playSound('bgMusic');
      playSound('waterFlow');
      
      const interval = setInterval(() => {
        updateResources(0.016); // ~60 FPS
      }, 16);

      return () => {
        clearInterval(interval);
        stopSound('bgMusic');
        stopSound('waterFlow');
      };
    } else {
      stopSound('bgMusic');
      stopSound('waterFlow');
    }
  }, [phase, updateResources, playSound, stopSound]);

  if (phase === 'menu') {
    return <MenuScreen />;
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-background">
      <Scene3D />
      <GameUI />
      <TutorialOverlay />
      {phase === 'ended' && <GameOverScreen />}
    </div>
  );
};

export default Index;
