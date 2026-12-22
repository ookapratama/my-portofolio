import { describe, expect, it } from "vitest";

import {
  DIGIT_LEFT,
  DIGIT_ROWS,
  DIGIT_TOP,
  SPIDER_PATH,
  SPIDER_SIZE,
  bitmapToPath,
  buildSpiderBitmap,
} from "./avatar";

const bitmap = buildSpiderBitmap();
const lit = (x: number, y: number) => bitmap[y]?.[x] === "#";

const inDigitBox = (x: number, y: number) =>
  x >= DIGIT_LEFT &&
  x < DIGIT_LEFT + DIGIT_ROWS[0].length &&
  y >= DIGIT_TOP &&
  y < DIGIT_TOP + DIGIT_ROWS.length;

// Number of 8-connected groups of lit pixels, ignoring the digit box.
function countPieces(ignoreDigit: boolean): number {
  const seen = new Set<string>();
  let pieces = 0;

  for (let y = 0; y < SPIDER_SIZE; y += 1) {
    for (let x = 0; x < SPIDER_SIZE; x += 1) {
      if (!lit(x, y) || seen.has(`${x},${y}`)) continue;
      if (ignoreDigit && inDigitBox(x, y)) continue;

      pieces += 1;
      const stack: [number, number][] = [[x, y]];
      seen.add(`${x},${y}`);
      while (stack.length > 0) {
        const [cx, cy] = stack.pop() as [number, number];
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            const nx = cx + dx;
            const ny = cy + dy;
            const key = `${nx},${ny}`;
            if (
              lit(nx, ny) &&
              !seen.has(key) &&
              !(ignoreDigit && inDigitBox(nx, ny))
            ) {
              seen.add(key);
              stack.push([nx, ny]);
            }
          }
        }
      }
    }
  }
  return pieces;
}

describe("spider bitmap", () => {
  it("is a square grid of lit and empty pixels", () => {
    expect(bitmap).toHaveLength(SPIDER_SIZE);
    for (const row of bitmap) {
      expect(row).toHaveLength(SPIDER_SIZE);
      expect(row).toMatch(/^[#.]+$/);
    }
  });

  it("is deterministic", () => {
    expect(buildSpiderBitmap()).toEqual(bitmap);
  });

  it("is light: a thin drawing, not a filled blob", () => {
    const pixels = bitmap.join("").split("#").length - 1;

    expect(pixels).toBeGreaterThan(100);
    expect(pixels).toBeLessThan(260);
  });

  it("uses one-pixel lines: almost no solid 2x2 blocks", () => {
    let blocks = 0;
    for (let y = 0; y < SPIDER_SIZE - 1; y += 1) {
      for (let x = 0; x < SPIDER_SIZE - 1; x += 1) {
        if (lit(x, y) && lit(x + 1, y) && lit(x, y + 1) && lit(x + 1, y + 1)) {
          blocks += 1;
        }
      }
    }

    // Only the small head disc (12 blocks) and where it joins the body ring
    // (2 more) may be solid; a filled body would have hundreds.
    expect(blocks).toBeLessThanOrEqual(16);
  });

  it("is left/right symmetric everywhere except inside the digit", () => {
    for (let y = 0; y < SPIDER_SIZE; y += 1) {
      for (let x = 0; x < SPIDER_SIZE; x += 1) {
        if (inDigitBox(x, y)) continue;
        expect(lit(x, y), `pixel ${x},${y}`).toBe(lit(SPIDER_SIZE - 1 - x, y));
      }
    }
  });

  it("the legs mirror top to bottom around the body", () => {
    // Legs live outside the head column, away from the digit and the head.
    for (let x = 0; x < 11; x += 1) {
      for (let y = 12; y <= 24; y += 1) {
        expect(lit(x, y), `pixel ${x},${y}`).toBe(lit(x, 36 - y));
      }
    }
  });

  it("the spider is one connected piece (nothing floats loose)", () => {
    expect(countPieces(true)).toBe(1);
  });

  it("only the digit stands apart from the body", () => {
    expect(countPieces(false)).toBe(2);
  });

  it("the digit 1 sits exactly where it is defined", () => {
    DIGIT_ROWS.forEach((row, rowIndex) => {
      row.split("").forEach((cell, colIndex) => {
        expect(lit(DIGIT_LEFT + colIndex, DIGIT_TOP + rowIndex)).toBe(
          cell === "#",
        );
      });
    });
  });

  it("the digit fits inside the body ring", () => {
    const center = (SPIDER_SIZE - 1) / 2;
    DIGIT_ROWS.forEach((row, rowIndex) => {
      row.split("").forEach((cell, colIndex) => {
        if (cell !== "#") return;
        const x = DIGIT_LEFT + colIndex;
        const y = DIGIT_TOP + rowIndex;
        // Body is centred at (16, 18) with radius 7.
        expect(Math.hypot(x - center, y - 18)).toBeLessThan(7);
      });
    });
  });

  it("has four legs reaching each side of the canvas", () => {
    const rowsTouchingEdge = (from: number, to: number) =>
      bitmap.filter((row) => row.slice(from, to).includes("#")).length;

    expect(rowsTouchingEdge(0, 3)).toBeGreaterThanOrEqual(8);
    expect(
      rowsTouchingEdge(SPIDER_SIZE - 3, SPIDER_SIZE),
    ).toBeGreaterThanOrEqual(8);
  });

  it("leaves a margin at the top so nothing is clipped", () => {
    expect(bitmap.slice(0, 4).join("")).not.toContain("#");
  });
});

describe("bitmapToPath", () => {
  // Rebuild the bitmap from the path and compare: proves nothing is lost.
  function rasterise(path: string): string[] {
    const rows = Array.from({ length: SPIDER_SIZE }, () =>
      Array<string>(SPIDER_SIZE).fill("."),
    );
    for (const match of path.matchAll(/M(\d+) (\d+)h(\d+)v1h-\3z/g)) {
      const [x, y, width] = [
        Number(match[1]),
        Number(match[2]),
        Number(match[3]),
      ];
      for (let i = 0; i < width; i += 1) rows[y][x + i] = "#";
    }
    return rows.map((row) => row.join(""));
  }

  it("draws exactly the same pixels as the bitmap", () => {
    expect(rasterise(SPIDER_PATH)).toEqual(bitmap);
  });

  it("merges horizontal runs into single rectangles", () => {
    expect(bitmapToPath(["###.#", "....."])).toBe("M0 0h3v1h-3zM4 0h1v1h-1z");
  });

  it("returns an empty path for an empty bitmap", () => {
    expect(bitmapToPath(["....", "...."])).toBe("");
    expect(bitmapToPath([])).toBe("");
  });

  it("is compact enough to inline (under 4 KB)", () => {
    expect(SPIDER_PATH.length).toBeLessThan(4000);
    expect(SPIDER_PATH).not.toMatch(/NaN|undefined/);
  });
});
