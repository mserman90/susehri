import { useGameStore } from '@/stores/useGameStore';
import { Building3D } from './Building3D';
import { GridCell } from './GridCell';
import { useEffect, useState } from 'react';

export const CityGrid = () => {
  const { buildings, gridSize, selectedBuildingType, addBuilding } = useGameStore();
  const [hoveredCell, setHoveredCell] = useState<[number, number] | null>(null);
  
  const handleCellClick = (x: number, z: number) => {
    if (selectedBuildingType) {
      addBuilding(selectedBuildingType, [x, 0, z]);
    }
  };

  return (
    <group>
      {/* Render buildings */}
      {buildings.map((building) => (
        <Building3D key={building.id} building={building} />
      ))}
      
      {/* Render grid cells for placement */}
      {selectedBuildingType && (
        <group>
          {Array.from({ length: gridSize }, (_, x) =>
            Array.from({ length: gridSize }, (_, z) => {
              const position: [number, number] = [x - gridSize / 2, z - gridSize / 2];
              const isHovered = hoveredCell?.[0] === position[0] && hoveredCell?.[1] === position[1];
              const isOccupied = buildings.some(
                b => Math.floor(b.position[0]) === position[0] && Math.floor(b.position[2]) === position[1]
              );
              
              return (
                <GridCell
                  key={`${x}-${z}`}
                  position={[position[0], 0, position[1]]}
                  isHovered={isHovered}
                  isOccupied={isOccupied}
                  onClick={() => handleCellClick(position[0], position[1])}
                  onPointerEnter={() => setHoveredCell(position)}
                  onPointerLeave={() => setHoveredCell(null)}
                />
              );
            })
          )}
        </group>
      )}
    </group>
  );
};
