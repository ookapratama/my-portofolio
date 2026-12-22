// Fan-art tribute (Hunter x Hunter, (c) Yoshihiro Togashi): the Phantom
// Troupe spider tattoo with its member number. It is a 33x33 pixel bitmap,
// drawn in code and rendered as one SVG path, so it stays razor sharp at any
// size and takes its colour from the page (currentColor).
//
// To change the number, edit DIGIT_ROWS (5 pixels wide, 9 tall).
export const SPIDER_SIZE = 33;

const CENTER_X = 16;
const BODY_Y = 18;
const BODY_RADIUS = 7;
const HEAD_Y = 8;
const HEAD_RADIUS = 2.5;

// "1": a flag, a stem and a base.
export const DIGIT_ROWS = [
  "..#..",
  ".##..",
  "..#..",
  "..#..",
  "..#..",
  "..#..",
  "..#..",
  "..#..",
  "#####",
];
export const DIGIT_LEFT = CENTER_X - 2;
export const DIGIT_TOP = BODY_Y - 4;

type Point = [number, number];

// Left-side legs as [start on the body ring, knee, foot], upper half only.
// The right side is mirrored left/right and the lower legs are mirrored
// top/bottom, so the spider is symmetric by construction.
const UPPER_LEFT_LEGS: Point[][] = [
  [
    [11, 13],
    [6, 4],
    [1, 6],
  ],
  [
    [9, 16],
    [3, 10],
    [0, 13],
  ],
];

type Grid = boolean[][];

function emptyGrid(): Grid {
  return Array.from({ length: SPIDER_SIZE }, () =>
    Array<boolean>(SPIDER_SIZE).fill(false),
  );
}

function setPixel(grid: Grid, x: number, y: number) {
  if (x >= 0 && x < SPIDER_SIZE && y >= 0 && y < SPIDER_SIZE) {
    grid[y][x] = true;
  }
}

function setSymmetric(grid: Grid, x: number, y: number) {
  setPixel(grid, x, y);
  setPixel(grid, SPIDER_SIZE - 1 - x, y);
}

// One-pixel-wide straight segment (Bresenham).
function drawLine(
  put: (x: number, y: number) => void,
  [x0, y0]: Point,
  [x1, y1]: Point,
) {
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  let x = x0;
  let y = y0;

  for (;;) {
    put(x, y);
    if (x === x1 && y === y1) break;
    const doubled = 2 * err;
    if (doubled > -dy) {
      err -= dy;
      x += sx;
    }
    if (doubled < dx) {
      err += dx;
      y += sy;
    }
  }
}

// Midpoint circle: a clean one-pixel ring.
function drawRing(grid: Grid, cx: number, cy: number, radius: number) {
  let x = radius;
  let y = 0;
  let error = 1 - radius;

  while (x >= y) {
    const offsets: Point[] = [
      [x, y],
      [y, x],
      [-y, x],
      [-x, y],
      [-x, -y],
      [-y, -x],
      [y, -x],
      [x, -y],
    ];
    for (const [dx, dy] of offsets) setPixel(grid, cx + dx, cy + dy);

    y += 1;
    if (error < 0) {
      error += 2 * y + 1;
    } else {
      x -= 1;
      error += 2 * (y - x) + 1;
    }
  }
}

// Rows of "#" (lit) and "." (empty), 33 wide and 33 tall.
export function buildSpiderBitmap(): string[] {
  const grid = emptyGrid();

  drawRing(grid, CENTER_X, BODY_Y, BODY_RADIUS);

  for (let y = 0; y < SPIDER_SIZE; y += 1) {
    for (let x = 0; x < SPIDER_SIZE; x += 1) {
      if (Math.hypot(x - CENTER_X, y - HEAD_Y) <= HEAD_RADIUS) {
        setPixel(grid, x, y);
      }
    }
  }
  setPixel(grid, CENTER_X, HEAD_Y + 2);
  setPixel(grid, CENTER_X, HEAD_Y + 3);

  const flipY = ([x, y]: Point): Point => [x, 2 * BODY_Y - y];
  const legs = [
    ...UPPER_LEFT_LEGS,
    ...UPPER_LEFT_LEGS.map((leg) => leg.map(flipY)),
  ];
  const putLeg = (x: number, y: number) => setSymmetric(grid, x, y);
  for (const [start, knee, foot] of legs) {
    drawLine(putLeg, start, knee);
    drawLine(putLeg, knee, foot);
  }

  DIGIT_ROWS.forEach((row, rowIndex) => {
    row.split("").forEach((cell, colIndex) => {
      if (cell === "#") {
        setPixel(grid, DIGIT_LEFT + colIndex, DIGIT_TOP + rowIndex);
      }
    });
  });

  return grid.map((row) => row.map((lit) => (lit ? "#" : ".")).join(""));
}

// One SVG path for the whole bitmap: each horizontal run of lit pixels
// becomes a single 1-pixel-high rectangle.
export function bitmapToPath(bitmap: string[]): string {
  const commands: string[] = [];

  bitmap.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (row[x] !== "#") {
        x += 1;
        continue;
      }
      let end = x;
      while (end < row.length && row[end] === "#") end += 1;
      const width = end - x;
      commands.push(`M${x} ${y}h${width}v1h-${width}z`);
      x = end;
    }
  });

  return commands.join("");
}

export const SPIDER_PATH = bitmapToPath(buildSpiderBitmap());
