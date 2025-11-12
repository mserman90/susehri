import { ThreeEvent } from '@react-three/fiber';

interface GridCellProps {
  position: [number, number, number];
  isHovered: boolean;
  isOccupied: boolean;
  onClick: () => void;
  onPointerEnter: () => void;
  onPointerLeave: () => void;
}

export const GridCell = ({
  position,
  isHovered,
  isOccupied,
  onClick,
  onPointerEnter,
  onPointerLeave,
}: GridCellProps) => {
  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!isOccupied) {
      onClick();
    }
  };

  return (
    <mesh
      position={position}
      onClick={handleClick}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <planeGeometry args={[0.9, 0.9]} />
      <meshBasicMaterial
        color={isOccupied ? '#ff4444' : isHovered ? '#44ff44' : '#44aaff'}
        opacity={0.3}
        transparent
      />
    </mesh>
  );
};
