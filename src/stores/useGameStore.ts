import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import { useSoundStore } from './useSoundStore';

export type BuildingType = 'water_tower' | 'treatment_plant' | 'pipe' | 'residential' | 'commercial' | 'industrial';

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
      
      // Daily income
      if (newDaysPassed > state.daysPassed) {
        const residentialCount = state.buildings.filter(b => b.type === 'residential').length;
        const commercialCount = state.buildings.filter(b => b.type === 'commercial').length;
        const industrialCount = state.buildings.filter(b => b.type === 'industrial').length;
        
        const dailyIncome = (residentialCount * 50) + (commercialCount * 100) + (industrialCount * 150);
        
        set({
          budget: state.budget + dailyIncome,
          daysPassed: newDaysPassed,
          score: state.score + Math.max(0, state.waterSupply - state.waterDemand) * 10,
        });
      }
      
      set({ gameTime: newGameTime });
      
      // Check game over conditions
      if (state.pollution > 100) {
        get().endGame();
      }
      
      if (state.waterDemand > state.waterSupply * 1.5) {
        get().endGame();
      }
    },
    
    updateBudget: (amount) => {
      set({ budget: get().budget + amount });
    },
  }))
);
