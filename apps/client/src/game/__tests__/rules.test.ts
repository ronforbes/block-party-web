import { describe, it, expect } from "vitest";
import { createEmptyBoard, toIndex } from "../../ecs/components/board";
import { swapPanels } from "../rules";

const makeBoardWithRow = () => {
  const board = createEmptyBoard(6, 6);
  const leftIndex = toIndex(0, 0, board.width);
  const rightIndex = toIndex(1, 0, board.width);
  board.cells[leftIndex] = { kind: "panel", color: "crimson", height: 1 };
  board.cells[rightIndex] = { kind: "panel", color: "azure", height: 1 };
  return board;
};

describe("swapPanels", () => {
  it("swaps adjacent panels and returns a new board instance", () => {
    const board = makeBoardWithRow();
    const next = swapPanels(board, 0, 0);

    const leftIndex = toIndex(0, 0, board.width);
    const rightIndex = toIndex(1, 0, board.width);

    expect(next).not.toBe(board);
    expect(board.cells[leftIndex].color).toBe("crimson");
    expect(board.cells[rightIndex].color).toBe("azure");
    expect(next.cells[leftIndex].color).toBe("azure");
    expect(next.cells[rightIndex].color).toBe("crimson");
  });

  it("returns original board when swap is out of bounds", () => {
    const board = makeBoardWithRow();
    const next = swapPanels(board, board.width - 1, 0);
    expect(next).toBe(board);
  });

  it("returns original board when either cell is not a panel", () => {
    const board = makeBoardWithRow();
    const emptyIndex = toIndex(1, 0, board.width);
    board.cells[emptyIndex] = { kind: "empty" };

    const next = swapPanels(board, 0, 0);
    expect(next).toBe(board);
  });
});
