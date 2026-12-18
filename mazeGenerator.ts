
type Cell = {
  x: number;
  y: number;
  visited: boolean;
  walls: {
    top: boolean;
    right: boolean;
    bottom: boolean;
    left: boolean;
  };
};

type Maze = Cell[][];

type MazePoint = {
  x: number;
  y: number;
  wall: "top" | "right" | "bottom" | "left";
};

const DIRECTIONS = [
  { dx: 0, dy: -1, wall: "top", opposite: "bottom" },
  { dx: 1, dy: 0, wall: "right", opposite: "left" },
  { dx: 0, dy: 1, wall: "bottom", opposite: "top" },
  { dx: -1, dy: 0, wall: "left", opposite: "right" },
] as const;

function generateMaze(width: number, height: number): Cell[][] {
  const grid: Cell[][] = Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => ({
      x,
      y,
      visited: false,
      walls: {
        top: true,
        right: true,
        bottom: true,
        left: true,
      },
    }))
  );

  const stack: Cell[] = [];
  const start = grid[0][0];

  start.visited = true;
  stack.push(start);

  while (stack.length > 0) {
    const current = stack[stack.length - 1];

    // Find unvisited neighboring cells
    const neighbors = DIRECTIONS
      .map((dir) => ({
        dir,
        cell: grid[current.y + dir.dy]?.[current.x + dir.dx],
      }))
      .filter(({ cell }) => cell && !cell.visited);

    if (neighbors.length === 0) {
      stack.pop();
      continue;
    }

    // Pick a random neighbor
    const { dir, cell } =
      neighbors[Math.floor(Math.random() * neighbors.length)];

    // Remove walls between current and neighbor
    current.walls[dir.wall] = false;
    cell.walls[dir.opposite] = false;

    cell.visited = true;
    stack.push(cell);
  }

  return grid;
}

function addEntranceAndExit(grid: Maze): {
  entrance: MazePoint;
  exit: MazePoint;
} {
  const height = grid.length;
  const width = grid[0].length;

  function randomBoundaryPoint(): MazePoint {
    const side = Math.floor(Math.random() * 4);

    switch (side) {
      case 0:
        return {
          x: Math.floor(Math.random() * width),
          y: 0,
          wall: "top",
        };
      case 1:
        return {
          x: width - 1,
          y: Math.floor(Math.random() * height),
          wall: "right",
        };
      case 2:
        return {
          x: Math.floor(Math.random() * width),
          y: height - 1,
          wall: "bottom",
        };
      default:
        return {
          x: 0,
          y: Math.floor(Math.random() * height),
          wall: "left",
        };
    }
  }

  const entrance = randomBoundaryPoint();
  let exit = randomBoundaryPoint();

  // Ensure entrance and exit are different
  while (
    entrance.x === exit.x &&
    entrance.y === exit.y
  ) {
    exit = randomBoundaryPoint();
  }

  grid[entrance.y][entrance.x].walls[entrance.wall] = false;
  grid[exit.y][exit.x].walls[exit.wall] = false;

  return { entrance, exit };
}

function addNoise(grid: Maze, density: number): void {
  const height = grid.length;
  const width = grid[0].length;

  density = Math.max(0, Math.min(1, density));

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cell = grid[y][x];

      // Only check right and bottom walls
      // to avoid processing each wall twice.

      if (x < width - 1 && cell.walls.right) {
        if (Math.random() < density) {
          cell.walls.right = false;
          grid[y][x + 1].walls.left = false;
        }
      }

      if (y < height - 1 && cell.walls.bottom) {
        if (Math.random() < density) {
          cell.walls.bottom = false;
          grid[y + 1][x].walls.top = false;
        }
      }
    }
  }
}
