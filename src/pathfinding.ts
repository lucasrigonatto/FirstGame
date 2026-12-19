import { blocked } from "./collision.ts";
import {
  PLAYER_RADIUS,
  WORLD_BOUNDS,
  type Obstacle,
} from "./world.ts";

export const CELL_SIZE = 0.5;

const SQRT2 = Math.SQRT2;
const DIRS: Array<[number, number, number]> = [
  [1, 0, 1],
  [-1, 0, 1],
  [0, 1, 1],
  [0, -1, 1],
  [1, 1, SQRT2],
  [1, -1, SQRT2],
  [-1, 1, SQRT2],
  [-1, -1, SQRT2],
];

export type PathPoint = { x: number; z: number };

export type PathResult = {
  points: PathPoint[];
  destination: PathPoint;
  ms: number;
  found: boolean;
};

type Cell = { cx: number; cz: number };

export class WalkGrid {
  readonly cols: number;
  readonly rows: number;
  private walkable: Uint8Array;
  private obstacles: Obstacle[] = [];

  constructor() {
    this.cols = Math.ceil((WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX) / CELL_SIZE);
    this.rows = Math.ceil((WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ) / CELL_SIZE);
    this.walkable = new Uint8Array(this.cols * this.rows);
  }

  rebuild(obstacles: Obstacle[]): void {
    this.obstacles = obstacles;
    for (let cz = 0; cz < this.rows; cz += 1) {
      for (let cx = 0; cx < this.cols; cx += 1) {
        const point = this.cellCenter(cx, cz);
        this.walkable[this.index(cx, cz)] = blocked(
          point.x,
          point.z,
          PLAYER_RADIUS,
          obstacles,
        )
          ? 0
          : 1;
      }
    }
  }

  findPath(startX: number, startZ: number, goalX: number, goalZ: number): PathResult {
    const t0 = performance.now();
    const start = this.nearestWalkable(startX, startZ) ?? this.worldToCell(startX, startZ);
    const requested = this.nearestWalkable(goalX, goalZ);
    const goal = requested ?? start;
    const destination = requested
      ? this.clampToWalkable(goalX, goalZ, requested)
      : this.cellCenter(start.cx, start.cz);

    let cells = this.astar(start, goal);
    let resolved = destination;
    let found = cells.length > 0 || this.sameCell(start, goal);
    if (!found) {
      const fallback = this.nearestReachable(start, goalX, goalZ);
      if (fallback) {
        cells = this.astar(start, fallback);
        resolved = this.cellCenter(fallback.cx, fallback.cz);
        found = cells.length > 0 || this.sameCell(start, fallback);
      }
    }
    const raw: PathPoint[] = [{ x: startX, z: startZ }];
    for (const cell of cells) {
      raw.push(this.cellCenter(cell.cx, cell.cz));
    }
    raw.push(resolved);
    const points = this.smooth(raw);
    if (points.length > 0) {
      points[0] = { x: startX, z: startZ };
    }
    return {
      points: points.slice(1),
      destination: resolved,
      ms: performance.now() - t0,
      found,
    };
  }

  private nearestReachable(start: Cell, goalX: number, goalZ: number): Cell | null {
    const total = this.cols * this.rows;
    const seen = new Uint8Array(total);
    const queue: number[] = [this.index(start.cx, start.cz)];
    seen[queue[0]] = 1;
    let best: Cell | null = null;
    let bestDist = Number.POSITIVE_INFINITY;
    let head = 0;
    while (head < queue.length) {
      const current = queue[head];
      head += 1;
      const cx = current % this.cols;
      const cz = (current / this.cols) | 0;
      const center = this.cellCenter(cx, cz);
      const dist = (center.x - goalX) ** 2 + (center.z - goalZ) ** 2;
      if (dist < bestDist) {
        bestDist = dist;
        best = { cx, cz };
      }
      for (const [dx, dz] of DIRS) {
        const nx = cx + dx;
        const nz = cz + dz;
        if (!this.inBounds(nx, nz) || !this.isWalkableCell(nx, nz)) {
          continue;
        }
        if (dx !== 0 && dz !== 0) {
          if (!this.isWalkableCell(cx + dx, cz) || !this.isWalkableCell(cx, cz + dz)) {
            continue;
          }
        }
        const next = this.index(nx, nz);
        if (seen[next]) {
          continue;
        }
        seen[next] = 1;
        queue.push(next);
      }
    }
    return best;
  }

  private clampToWalkable(x: number, z: number, cell: Cell): PathPoint {
    if (!blocked(x, z, PLAYER_RADIUS, this.obstacles)) {
      return { x, z };
    }
    return this.cellCenter(cell.cx, cell.cz);
  }

  private astar(start: Cell, goal: Cell): Cell[] {
    if (this.sameCell(start, goal)) {
      return [];
    }
    const total = this.cols * this.rows;
    const gScore = new Float32Array(total);
    const cameFrom = new Int32Array(total);
    const closed = new Uint8Array(total);
    gScore.fill(Number.POSITIVE_INFINITY);
    cameFrom.fill(-1);

    const startIndex = this.index(start.cx, start.cz);
    const goalIndex = this.index(goal.cx, goal.cz);
    gScore[startIndex] = 0;

    const heap = new BinaryHeap();
    heap.push(startIndex, this.heuristic(start, goal));

    while (heap.size > 0) {
      const current = heap.pop();
      if (closed[current]) {
        continue;
      }
      closed[current] = 1;
      if (current === goalIndex) {
        return this.reconstruct(cameFrom, current);
      }
      const cx = current % this.cols;
      const cz = (current / this.cols) | 0;
      for (const [dx, dz, cost] of DIRS) {
        const nx = cx + dx;
        const nz = cz + dz;
        if (!this.inBounds(nx, nz) || !this.isWalkableCell(nx, nz)) {
          continue;
        }
        if (dx !== 0 && dz !== 0) {
          if (!this.isWalkableCell(cx + dx, cz) || !this.isWalkableCell(cx, cz + dz)) {
            continue;
          }
        }
        const next = this.index(nx, nz);
        if (closed[next]) {
          continue;
        }
        const tentative = gScore[current] + cost;
        if (tentative >= gScore[next]) {
          continue;
        }
        cameFrom[next] = current;
        gScore[next] = tentative;
        heap.push(next, tentative + this.heuristic({ cx: nx, cz: nz }, goal));
      }
    }
    return [];
  }

  private reconstruct(cameFrom: Int32Array, current: number): Cell[] {
    const cells: Cell[] = [];
    let cursor = current;
    while (cursor >= 0) {
      cells.push({ cx: cursor % this.cols, cz: (cursor / this.cols) | 0 });
      cursor = cameFrom[cursor];
    }
    cells.reverse();
    return cells;
  }

  private smooth(points: PathPoint[]): PathPoint[] {
    if (points.length <= 2) {
      return points;
    }
    const out: PathPoint[] = [points[0]];
    let anchor = 0;
    while (anchor < points.length - 1) {
      let farthest = anchor + 1;
      for (let i = points.length - 1; i > anchor + 1; i -= 1) {
        if (this.hasLineOfSight(points[anchor], points[i])) {
          farthest = i;
          break;
        }
      }
      out.push(points[farthest]);
      anchor = farthest;
    }
    return out;
  }

  private hasLineOfSight(a: PathPoint, b: PathPoint): boolean {
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const dist = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(dist / (CELL_SIZE * 0.5)));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const cell = this.worldToCell(a.x + dx * t, a.z + dz * t);
      if (!this.inBounds(cell.cx, cell.cz) || !this.isWalkableCell(cell.cx, cell.cz)) {
        return false;
      }
    }
    return true;
  }

  private nearestWalkable(x: number, z: number): Cell | null {
    const origin = this.worldToCell(x, z);
    if (this.inBounds(origin.cx, origin.cz) && this.isWalkableCell(origin.cx, origin.cz)) {
      return origin;
    }
    const maxRadius = Math.max(this.cols, this.rows);
    for (let radius = 1; radius <= maxRadius; radius += 1) {
      let best: Cell | null = null;
      let bestDist = Number.POSITIVE_INFINITY;
      for (let dz = -radius; dz <= radius; dz += 1) {
        for (let dx = -radius; dx <= radius; dx += 1) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== radius) {
            continue;
          }
          const cx = origin.cx + dx;
          const cz = origin.cz + dz;
          if (!this.inBounds(cx, cz) || !this.isWalkableCell(cx, cz)) {
            continue;
          }
          const center = this.cellCenter(cx, cz);
          const dist = (center.x - x) ** 2 + (center.z - z) ** 2;
          if (dist < bestDist) {
            bestDist = dist;
            best = { cx, cz };
          }
        }
      }
      if (best) {
        return best;
      }
    }
    return null;
  }

  private heuristic(a: Cell, b: Cell): number {
    const dx = Math.abs(a.cx - b.cx);
    const dz = Math.abs(a.cz - b.cz);
    return dx + dz + (SQRT2 - 2) * Math.min(dx, dz);
  }

  private worldToCell(x: number, z: number): Cell {
    return {
      cx: Math.floor((x - WORLD_BOUNDS.minX) / CELL_SIZE),
      cz: Math.floor((z - WORLD_BOUNDS.minZ) / CELL_SIZE),
    };
  }

  private cellCenter(cx: number, cz: number): PathPoint {
    return {
      x: WORLD_BOUNDS.minX + (cx + 0.5) * CELL_SIZE,
      z: WORLD_BOUNDS.minZ + (cz + 0.5) * CELL_SIZE,
    };
  }

  private index(cx: number, cz: number): number {
    return cz * this.cols + cx;
  }

  private inBounds(cx: number, cz: number): boolean {
    return cx >= 0 && cz >= 0 && cx < this.cols && cz < this.rows;
  }

  private isWalkableCell(cx: number, cz: number): boolean {
    return this.walkable[this.index(cx, cz)] === 1;
  }

  private sameCell(a: Cell, b: Cell): boolean {
    return a.cx === b.cx && a.cz === b.cz;
  }
}

class BinaryHeap {
  private nodes: number[] = [];
  private scores: number[] = [];

  get size(): number {
    return this.nodes.length;
  }

  push(node: number, score: number): void {
    this.nodes.push(node);
    this.scores.push(score);
    this.bubbleUp(this.nodes.length - 1);
  }

  pop(): number {
    const top = this.nodes[0];
    const lastNode = this.nodes.pop();
    const lastScore = this.scores.pop();
    if (this.nodes.length > 0 && lastNode !== undefined && lastScore !== undefined) {
      this.nodes[0] = lastNode;
      this.scores[0] = lastScore;
      this.sinkDown(0);
    }
    return top;
  }

  private bubbleUp(index: number): void {
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (this.scores[index] >= this.scores[parent]) {
        break;
      }
      this.swap(index, parent);
      index = parent;
    }
  }

  private sinkDown(index: number): void {
    const length = this.nodes.length;
    while (true) {
      const left = index * 2 + 1;
      const right = left + 1;
      let smallest = index;
      if (left < length && this.scores[left] < this.scores[smallest]) {
        smallest = left;
      }
      if (right < length && this.scores[right] < this.scores[smallest]) {
        smallest = right;
      }
      if (smallest === index) {
        break;
      }
      this.swap(index, smallest);
      index = smallest;
    }
  }

  private swap(a: number, b: number): void {
    const node = this.nodes[a];
    const score = this.scores[a];
    this.nodes[a] = this.nodes[b];
    this.scores[a] = this.scores[b];
    this.nodes[b] = node;
    this.scores[b] = score;
  }
}
