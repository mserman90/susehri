import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGameStore } from '@/stores/useGameStore';
import { useSoundStore } from '@/stores/useSoundStore';
import { Trophy, RotateCcw, Home } from 'lucide-react';
import { useEffect } from 'react';

export const GameOverScreen = () => {
  const { score, daysPassed, resetGame, startGame } = useGameStore();
  const { playSound, stopSound } = useSoundStore();
  
  useEffect(() => {
    // Stop music when game over
    stopSound('bgMusic');
    stopSound('waterFlow');
  }, [stopSound]);
  
  const handleRestart = () => {
    playSound('buttonClick');
    startGame();
  };
  
  const handleMenu = () => {
    playSound('buttonClick');
    resetGame();
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <Card className="max-w-lg w-full p-8 space-y-6 shadow-glow">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="p-4 bg-destructive/10 rounded-full">
              <Trophy className="w-16 h-16 text-destructive" />
            </div>
          </div>
          
          <h2 className="text-4xl font-bold text-destructive">Oyun Bitti!</h2>
          
          <p className="text-muted-foreground">
            Su yönetimi başarısız oldu veya kirlilik kontrolden çıktı!
          </p>
        </div>

        <div className="space-y-3 bg-muted/30 p-6 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Toplam Puan:</span>
            <span className="text-2xl font-bold text-primary">{score.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Gün:</span>
            <span className="text-lg font-semibold">{daysPassed}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted-foreground">Gün Başına Puan:</span>
            <span className="text-lg font-semibold">
              {daysPassed > 0 ? Math.floor(score / daysPassed) : 0}
            </span>
          </div>
        </div>

        <div className="flex gap-3">
          <Button
            onClick={handleRestart}
            className="flex-1"
            size="lg"
          >
            <RotateCcw className="w-5 h-5 mr-2" />
            Tekrar Oyna
          </Button>
          <Button
            onClick={handleMenu}
            variant="outline"
            className="flex-1"
            size="lg"
          >
            <Home className="w-5 h-5 mr-2" />
            Ana Menü
          </Button>
        </div>
      </Card>
    </div>
  );
};
