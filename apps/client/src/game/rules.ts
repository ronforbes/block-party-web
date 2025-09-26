import type { BoardState } from "../ecs/components/board";
import { toIndex } from "../ecs/components/board";

export const swapPanels = (board: BoardState, column: number, row: number): BoardState => {
  if (column < 0 || column + 1 >= board.width) {
    return board;
  }

  if (row < 0 || row >= board.height) {
    return board;
  }

  const leftIndex = toIndex(column, row, board.width);
  const rightIndex = toIndex(column + 1, row, board.width);
  const left = board.cells[leftIndex];
  const right = board.cells[rightIndex];

  if (left.kind !== "panel" || right.kind !== "panel") {
    return board;
  }

  const nextCells = board.cells.slice();
  nextCells[leftIndex] = right;
  nextCells[rightIndex] = left;

  if (arraysEqual(nextCells, board.cells)) {
    return board;
  }

  return {
    ...board,
    cells: nextCells
  };
};

const arraysEqual = (a: unknown[], b: unknown[]) => {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
};
