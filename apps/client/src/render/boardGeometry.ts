import type { BoardState } from "../ecs/components/board";

export const PANEL_SIZE = 1;
export const PANEL_SPACING = 1.08;

export const getBoardOffsets = (board: BoardState) => {
  const offsetX = ((board.width - 1) * PANEL_SPACING) / 2;
  const offsetY = ((board.height - 1) * PANEL_SPACING) / 2;
  return { offsetX, offsetY };
};

export const getCellPosition = (board: BoardState, column: number, row: number) => {
  const { offsetX, offsetY } = getBoardOffsets(board);
  const x = column * PANEL_SPACING - offsetX;
  const y = row * PANEL_SPACING - offsetY;
  return { x, y };
};
