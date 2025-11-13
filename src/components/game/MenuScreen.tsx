import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useGameStore } from '@/stores/useGameStore';
import { useSoundStore } from '@/stores/useSoundStore';
import { Droplets, Play } from 'lucide-react';

export const MenuScreen = () => {
  const { startGame } = useGameStore();
  const { playSound } = useSoundStore();
  
  const handleStart = () => {
    playSound('buttonClick');
    startGame();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-water-light via-primary to-water-dark p-4">
      <Card className="max-w-2xl w-full p-8 space-y-6 shadow-glow">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="p-4 bg-primary/10 rounded-full">
              <Droplets className="w-16 h-16 text-primary" />
            </div>
          </div>
          
          <h1 className="text-5xl font-bold bg-gradient-to-r from-primary to-water-glow bg-clip-text text-transparent">
            Water City Simulator
          </h1>
          
          <p className="text-lg text-muted-foreground max-w-lg mx-auto">
            Şehrinizin su altyapısını yönetin! Su kuleleri inşa edin, arıtma tesisleri kurun ve şehrinizi büyütün.
          </p>
        </div>

        <div className="space-y-4 bg-muted/30 p-6 rounded-lg">
          <h2 className="font-semibold text-lg">Nasıl Oynanır?</h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">•</span>
              <span><strong>Su Kuleleri:</strong> Şehrinize su sağlar</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">•</span>
              <span><strong>Arıtma Tesisleri:</strong> Kirliliği azaltır</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">•</span>
              <span><strong>Konut/Ticari/Sanayi:</strong> Gelir sağlar ama su tüketir</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-primary font-bold">•</span>
              <span><strong>Dikkat:</strong> Su talebi arzı aşarsa veya kirlilik çok yüksekse oyun biter!</span>
            </li>
          </ul>
        </div>

        <div className="flex justify-center pt-4">
          <Button
            size="lg"
            onClick={handleStart}
            className="text-lg px-8 shadow-water hover:shadow-glow transition-all"
          >
            <Play className="w-5 h-5 mr-2" />
            Oyunu Başlat
          </Button>
        </div>
      </Card>
    </div>
  );
};
