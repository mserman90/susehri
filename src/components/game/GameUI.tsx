import { useGameStore } from '@/stores/useGameStore';
import { useSoundStore } from '@/stores/useSoundStore';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
  Droplets,
  Factory,
  Home,
  Building2,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Trash2,
  ArrowUpCircle,
  Volume2,
  VolumeX,
  Cloud,
  CloudRain,
  CloudLightning,
  Sun,
} from 'lucide-react';

export const GameUI = () => {
  const {
    phase,
    budget,
    waterSupply,
    waterDemand,
    pollution,
    daysPassed,
    score,
    selectedBuilding,
    selectedBuildingType,
    buildings,
    weather,
    setSelectedBuildingType,
    removeBuilding,
    upgradeBuilding,
    selectBuilding,
  } = useGameStore();
  
  const { isMuted, toggleMute, playSound } = useSoundStore();
  
  const handleBuildingSelect = (type: typeof selectedBuildingType) => {
    setSelectedBuildingType(type);
    playSound('buttonClick');
  };

  if (phase !== 'playing' && phase !== 'paused') return null;

  const selectedBuildingData = buildings.find(b => b.id === selectedBuilding);
  const waterBalance = waterSupply - waterDemand;
  const waterPercentage = waterDemand > 0 ? Math.min((waterSupply / waterDemand) * 100, 100) : 100;
  
  const weatherIcons = {
    clear: Sun,
    rain: CloudRain,
    storm: CloudLightning,
    drought: Cloud,
  };
  
  const weatherColors = {
    clear: 'text-yellow-500',
    rain: 'text-blue-500',
    storm: 'text-purple-500',
    drought: 'text-orange-500',
  };
  
  const weatherLabels = {
    clear: 'Açık',
    rain: 'Yağmurlu',
    storm: 'Fırtına',
    drought: 'Kuraklık',
  };
  
  const WeatherIcon = weatherIcons[weather];

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Top Stats Bar */}
      <Card className="budget-indicator absolute top-4 left-1/2 -translate-x-1/2 pointer-events-auto shadow-water">
        <div className="flex items-center gap-6 p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleMute}
            className="shrink-0"
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </Button>
          
          <Separator orientation="vertical" className="h-10" />
          
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-success" />
            <div>
              <p className="text-xs text-muted-foreground">Bütçe</p>
              <p className="text-lg font-bold">${budget.toLocaleString()}</p>
            </div>
          </div>
          
          <Separator orientation="vertical" className="h-10" />
          
          <div className="water-indicator flex items-center gap-2">
            <Droplets className="w-5 h-5 text-primary" />
            <div>
              <p className="text-xs text-muted-foreground">Su Dengesi</p>
              <p className="text-lg font-bold">
                {waterSupply} / {waterDemand}
                <span className={waterBalance >= 0 ? 'text-success' : 'text-destructive'}>
                  {' '}({waterBalance >= 0 ? '+' : ''}{waterBalance})
                </span>
              </p>
              <Progress value={waterPercentage} className="w-32 h-2 mt-1" />
            </div>
          </div>
          
          <Separator orientation="vertical" className="h-10" />
          
          <div className="pollution-indicator flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-warning" />
            <div>
              <p className="text-xs text-muted-foreground">Kirlilik</p>
              <p className="text-lg font-bold">{pollution.toFixed(0)}%</p>
              <Progress value={pollution} className="w-32 h-2 mt-1" />
            </div>
          </div>
          
          <Separator orientation="vertical" className="h-10" />
          
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-accent" />
            <div>
              <p className="text-xs text-muted-foreground">Puan / Gün</p>
              <p className="text-lg font-bold">{score.toLocaleString()} / {daysPassed}</p>
            </div>
          </div>
          
          <Separator orientation="vertical" className="h-10" />
          
          <div className="weather-indicator flex items-center gap-2">
            <WeatherIcon className={`w-5 h-5 ${weatherColors[weather]}`} />
            <div>
              <p className="text-xs text-muted-foreground">Hava Durumu</p>
              <p className="text-lg font-bold">{weatherLabels[weather]}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Building Menu */}
      <Card className="absolute left-4 top-20 pointer-events-auto shadow-water">
        <div className="p-4">
          <h3 className="font-bold mb-3">Yapılar</h3>
          <div className="flex flex-col gap-2">
            <Button
              variant={selectedBuildingType === 'water_tower' ? 'default' : 'outline'}
              onClick={() => handleBuildingSelect('water_tower')}
              className="building-menu-water-tower justify-start"
              size="sm"
            >
              <Droplets className="w-4 h-4 mr-2" />
              Su Kulesi - $500
            </Button>
            <Button
              variant={selectedBuildingType === 'treatment_plant' ? 'default' : 'outline'}
              onClick={() => handleBuildingSelect('treatment_plant')}
              className="justify-start"
              size="sm"
            >
              <Factory className="w-4 h-4 mr-2" />
              Arıtma - $1,500
            </Button>
            <Button
              variant={selectedBuildingType === 'residential' ? 'default' : 'outline'}
              onClick={() => handleBuildingSelect('residential')}
              className="building-menu-residential justify-start"
              size="sm"
            >
              <Home className="w-4 h-4 mr-2" />
              Konut - $300
            </Button>
            <Button
              variant={selectedBuildingType === 'commercial' ? 'default' : 'outline'}
              onClick={() => handleBuildingSelect('commercial')}
              className="justify-start"
              size="sm"
            >
              <Building2 className="w-4 h-4 mr-2" />
              Ticari - $800
            </Button>
            <Button
              variant={selectedBuildingType === 'industrial' ? 'default' : 'outline'}
              onClick={() => handleBuildingSelect('industrial')}
              className="justify-start"
              size="sm"
            >
              <Factory className="w-4 h-4 mr-2" />
              Sanayi - $1,200
            </Button>
          </div>
          {selectedBuildingType && (
            <Button
              variant="ghost"
              onClick={() => {
                setSelectedBuildingType(null);
                playSound('buttonClick');
              }}
              className="w-full mt-2"
              size="sm"
            >
              İptal
            </Button>
          )}
        </div>
      </Card>

      {/* Selected Building Info */}
      {selectedBuildingData && (
        <Card className="absolute right-4 top-20 pointer-events-auto shadow-water">
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold">Yapı Bilgisi</h3>
              <Badge>{selectedBuildingData.type}</Badge>
            </div>
            
            <Separator />
            
            <div className="space-y-2 text-sm">
              <p>Seviye: {selectedBuildingData.level}</p>
              {selectedBuildingData.waterSupply ? (
                <p className="text-primary">Su Üretimi: +{selectedBuildingData.waterSupply}</p>
              ) : null}
              {selectedBuildingData.waterDemand ? (
                <p className="text-warning">Su Tüketimi: -{selectedBuildingData.waterDemand}</p>
              ) : null}
              {selectedBuildingData.pollutionGeneration ? (
                <p className={selectedBuildingData.pollutionGeneration > 0 ? 'text-destructive' : 'text-success'}>
                  Kirlilik: {selectedBuildingData.pollutionGeneration > 0 ? '+' : ''}{selectedBuildingData.pollutionGeneration}
                </p>
              ) : null}
            </div>
            
            <Separator />
            
            <div className="flex gap-2">
              {selectedBuildingData.level < 3 && (
                <Button
                  size="sm"
                  onClick={() => upgradeBuilding(selectedBuildingData.id)}
                  className="flex-1"
                >
                  <ArrowUpCircle className="w-4 h-4 mr-1" />
                  Geliştir
                </Button>
              )}
              <Button
                size="sm"
                variant="destructive"
                onClick={() => {
                  removeBuilding(selectedBuildingData.id);
                  selectBuilding(null);
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Info Text */}
      {selectedBuildingType && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-auto">
          <Badge variant="secondary" className="text-sm px-4 py-2">
            Yeşil bir hücreye tıklayarak yapıyı yerleştirin
          </Badge>
        </div>
      )}
    </div>
  );
};
