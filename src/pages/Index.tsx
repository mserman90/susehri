import { useEffect } from 'react';
import { useGameStore } from '@/stores/useGameStore';
import { Scene3D } from '@/components/game/Scene3D';
import { GameUI } from '@/components/game/GameUI';
import { MenuScreen } from '@/components/game/MenuScreen';
import { GameOverScreen } from '@/components/game/GameOverScreen';

const Index = () => {
  const { phase, updateResources } = useGameStore();

  useEffect(() => {
    if (phase === 'playing') {
      const interval = setInterval(() => {
        updateResources(0.016); // ~60 FPS
      }, 16);

      return () => clearInterval(interval);
    }
  }, [phase, updateResources]);

  if (phase === 'menu') {
    return <MenuScreen />;
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-background">
      <Scene3D />
      <GameUI />
      {phase === 'ended' && <GameOverScreen />}
    </div>
  );
};

export default Index;
