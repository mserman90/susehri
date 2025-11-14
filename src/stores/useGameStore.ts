import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { useSoundStore } from './useSoundStore';

export type BuildingType = 'water_tower' | 'treatment_plant' | 'pipe' | 'residential' | 'commercial' | 'industrial';

export type WeatherType = 'clear' | 'rain' | 'storm' | 'drought';

export interface Building {
  id: string;
  type: BuildingType;
  position: [number, number, number];
  level: number;
  waterSupply?: number;
  waterDemand?: number;
  pollutionGeneration?: number;
}

export interface GameState {
  // Game status
  phase: 'menu' | 'playing' | 'paused' | 'ended';
  score: number;
  
  // Resources
  budget: number;
  waterSupply: number;
  waterDemand: number;
  pollution: number;
  
  // Buildings
  buildings: Building[];
  selectedBuilding: string | null;
  selectedBuildingType: BuildingType | null;
  
  // Grid
  gridSize: number;
  
  // Time
  gameTime: number;
  daysPassed: number;
  
  // Weather
  weather: WeatherType;
  weatherTimer: number;
  weatherDuration: number;
  
  // Actions
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  endGame: () => void;
  resetGame: () => void;
  
  addBuilding: (type: BuildingType, position: [number, number, number]) => void;
  removeBuilding: (id: string) => void;
  upgradeBuilding: (id: string) => void;
  selectBuilding: (id: string | null) => void;
  setSelectedBuildingType: (type: BuildingType | null) => void;
  
  updateResources: (delta: number) => void;
  updateBudget: (amount: number) => void;
}

const BUILDING_COSTS: Record<BuildingType, number> = {
  water_tower: 500,
  treatment_plant: 1500,
  pipe: 50,
  residential: 300,
  commercial: 800,
  industrial: 1200,
};

const BUILDING_SUPPLY: Record<BuildingType, number> = {
  water_tower: 100,
  treatment_plant: 0,
  pipe: 0,
  residential: 0,
  commercial: 0,
  industrial: 0,
};

const BUILDING_DEMAND: Record<BuildingType, number> = {
  water_tower: 0,
  treatment_plant: 20,
  pipe: 0,
  residential: 30,
  commercial: 50,
  industrial: 80,
};

const BUILDING_POLLUTION: Record<BuildingType, number> = {
  water_tower: 0,
  treatment_plant: -20,
  pipe: 0,
  residential: 5,
  commercial: 10,
  industrial: 25,
};

export const useGameStore = create<GameState>()(
  subscribeWithSelector((set, get) => ({
    // Initial state
    phase: 'menu',
    score: 0,
    
    budget: 5000,
    waterSupply: 0,
    waterDemand: 0,
    pollution: 0,
    
    buildings: [],
    selectedBuilding: null,
    selectedBuildingType: null,
    
    gridSize: 20,
    
    gameTime: 0,
    daysPassed: 0,
    
    weather: 'clear',
    weatherTimer: 0,
    weatherDuration: 20,
    
    // Actions
    startGame: () => {
      set({
        phase: 'playing',
        score: 0,
        budget: 5000,
        waterSupply: 0,
        waterDemand: 0,
        pollution: 0,
        buildings: [],
        selectedBuilding: null,
        selectedBuildingType: null,
        gameTime: 0,
        daysPassed: 0,
        weather: 'clear',
        weatherTimer: 0,
        weatherDuration: 20,
      });
    },
    
    pauseGame: () => set({ phase: 'paused' }),
    resumeGame: () => set({ phase: 'playing' }),
    endGame: () => set({ phase: 'ended' }),
    
    resetGame: () => {
      get().startGame();
      set({ phase: 'menu' });
    },
    
    addBuilding: (type, position) => {
      const state = get();
      const cost = BUILDING_COSTS[type];
      
      if (state.budget < cost) {
        return;
      }
      
      const newBuilding: Building = {
        id: `${type}-${Date.now()}-${Math.random()}`,
        type,
        position,
        level: 1,
        waterSupply: BUILDING_SUPPLY[type],
        waterDemand: BUILDING_DEMAND[type],
        pollutionGeneration: BUILDING_POLLUTION[type],
      };
      
      set({
        buildings: [...state.buildings, newBuilding],
        budget: state.budget - cost,
        waterSupply: state.waterSupply + (newBuilding.waterSupply || 0),
        waterDemand: state.waterDemand + (newBuilding.waterDemand || 0),
        pollution: Math.max(0, state.pollution + (newBuilding.pollutionGeneration || 0)),
      });
      
      // Play building placement sound
      useSoundStore.getState().playSound('buildingPlace');
    },
    
    removeBuilding: (id) => {
      const state = get();
      const building = state.buildings.find(b => b.id === id);
      
      if (!building) return;
      
      set({
        buildings: state.buildings.filter(b => b.id !== id),
        waterSupply: state.waterSupply - (building.waterSupply || 0),
        waterDemand: state.waterDemand - (building.waterDemand || 0),
        pollution: Math.max(0, state.pollution - (building.pollutionGeneration || 0)),
        budget: state.budget + Math.floor(BUILDING_COSTS[building.type] * 0.5),
      });
      
      // Play building removal sound
      useSoundStore.getState().playSound('buildingRemove');
    },
    
    upgradeBuilding: (id) => {
      const state = get();
      const building = state.buildings.find(b => b.id === id);
      
      if (!building || building.level >= 3) return;
      
      const upgradeCost = BUILDING_COSTS[building.type] * building.level;
      
      if (state.budget < upgradeCost) return;
      
      const upgradedBuilding = {
        ...building,
        level: building.level + 1,
        waterSupply: (building.waterSupply || 0) * 1.5,
        waterDemand: (building.waterDemand || 0) * 1.2,
      };
      
      set({
        buildings: state.buildings.map(b => b.id === id ? upgradedBuilding : b),
        budget: state.budget - upgradeCost,
        waterSupply: state.waterSupply + ((upgradedBuilding.waterSupply || 0) - (building.waterSupply || 0)),
        waterDemand: state.waterDemand + ((upgradedBuilding.waterDemand || 0) - (building.waterDemand || 0)),
      });
      
      // Play building upgrade sound
      useSoundStore.getState().playSound('buildingUpgrade');
    },
    
    selectBuilding: (id) => set({ selectedBuilding: id }),
    setSelectedBuildingType: (type) => set({ selectedBuildingType: type }),
    
    updateResources: (delta) => {
      const state = get();
      
      if (state.phase !== 'playing') return;
      
      const newGameTime = state.gameTime + delta;
      const newDaysPassed = Math.floor(newGameTime / 10);
      const newWeatherTimer = state.weatherTimer + delta;
      
      // Weather system
      let newWeather = state.weather;
      let newWeatherDuration = state.weatherDuration;
      let updatedWeatherTimer = newWeatherTimer;
      
      if (newWeatherTimer >= state.weatherDuration) {
        // Change weather
        const weatherOptions: WeatherType[] = ['clear', 'rain', 'storm', 'drought'];
        const weights = [0.4, 0.3, 0.15, 0.15]; // Clear is most common
        const random = Math.random();
        let sum = 0;
        
        for (let i = 0; i < weatherOptions.length; i++) {
          sum += weights[i];
          if (random <= sum) {
            newWeather = weatherOptions[i];
            break;
          }
        }
        
        // Set new duration (15-30 seconds)
        newWeatherDuration = 15 + Math.random() * 15;
        updatedWeatherTimer = 0;
        
        // Play weather sound
        useSoundStore.getState().playSound('buttonClick');
      }
      
      // Calculate weather modifiers
      let waterSupplyModifier = 1;
      let waterDemandModifier = 1;
      let pollutionModifier = 1;
      
      switch (newWeather) {
        case 'rain':
          waterSupplyModifier = 1.3; // 30% more water supply
          pollutionModifier = 0.9; // 10% less pollution
          break;
        case 'storm':
          waterSupplyModifier = 1.5; // 50% more water supply
          pollutionModifier = 0.8; // 20% less pollution (rain cleans)
          waterDemandModifier = 0.9; // 10% less demand (people conserve)
          break;
        case 'drought':
          waterSupplyModifier = 0.6; // 40% less water supply
          waterDemandModifier = 1.3; // 30% more demand
          pollutionModifier = 1.2; // 20% more pollution
          break;
      }
      
      // Apply weather effects to water supply/demand
      const baseWaterSupply = state.buildings.reduce((sum, b) => sum + (b.waterSupply || 0), 0);
      const baseWaterDemand = state.buildings.reduce((sum, b) => sum + (b.waterDemand || 0), 0);
      const basePollution = state.buildings.reduce((sum, b) => sum + (b.pollutionGeneration || 0), 0);
      
      const effectiveWaterSupply = baseWaterSupply * waterSupplyModifier;
      const effectiveWaterDemand = baseWaterDemand * waterDemandModifier;
      const effectivePollution = Math.max(0, basePollution * pollutionModifier);
      
      // Daily income
      if (newDaysPassed > state.daysPassed) {
        const residentialCount = state.buildings.filter(b => b.type === 'residential').length;
        const commercialCount = state.buildings.filter(b => b.type === 'commercial').length;
        const industrialCount = state.buildings.filter(b => b.type === 'industrial').length;
        
        const dailyIncome = (residentialCount * 50) + (commercialCount * 100) + (industrialCount * 150);
        
        set({
          budget: state.budget + dailyIncome,
          daysPassed: newDaysPassed,
          score: state.score + Math.max(0, effectiveWaterSupply - effectiveWaterDemand) * 10,
        });
      }
      
      set({ 
        gameTime: newGameTime,
        weather: newWeather,
        weatherTimer: updatedWeatherTimer,
        weatherDuration: newWeatherDuration,
        waterSupply: effectiveWaterSupply,
        waterDemand: effectiveWaterDemand,
        pollution: effectivePollution,
      });
      
      // Check game over conditions
      if (effectivePollution > 100) {
        get().endGame();
      }
      
      if (effectiveWaterDemand > effectiveWaterSupply * 1.5) {
        get().endGame();
      }
    },
    
    updateBudget: (amount) => {
      set({ budget: get().budget + amount });
    },
  }))
);
