import { createComponentToken } from "../component";

export type PanelKind = "empty" | "panel" | "garbage";

export type PanelColor =
  | "crimson"
  | "amber"
  | "emerald"
  | "azure"
  | "violet"
  | "rose";

export interface BoardCell {
  kind: PanelKind;
  color?: PanelColor;
  height?: number;
}

export interface BoardState {
  width: number;
  height: number;
  cells: BoardCell[];
}

export const BoardComponent = createComponentToken<BoardState>("board");

export const BOARD_COLUMNS = 6;
export const BOARD_VISIBLE_ROWS = 12;
export const BOARD_BUFFER_ROWS = 2;
export const BOARD_TOTAL_ROWS = BOARD_VISIBLE_ROWS + BOARD_BUFFER_ROWS;

export const toIndex = (x: number, y: number, width: number): number => y * width + x;

export const createEmptyBoard = (
  width: number = BOARD_COLUMNS,
  height: number = BOARD_TOTAL_ROWS
): BoardState => ({
  width,
  height,
  cells: Array.from({ length: width * height }, () => ({ kind: "empty" as const }))
});
