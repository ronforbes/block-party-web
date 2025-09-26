import { createComponentToken } from "../component";
import type { Entity } from "../world";

export interface CursorState {
  board: Entity;
  column: number;
  row: number;
}

export const CursorComponent = createComponentToken<CursorState>("cursor");
