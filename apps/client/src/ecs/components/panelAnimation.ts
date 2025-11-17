import { createComponentToken } from "../component";

/**
 * Animation state for a panel moving from one grid position to another.
 * Based on Tetris Attack timing: 4 frames at 60 FPS = ~67ms
 */
export interface PanelAnimation {
  /** Starting column position */
  fromCol: number;
  /** Starting row position */
  fromRow: number;
  /** Target column position */
  toCol: number;
  /** Target row position */
  toRow: number;
  /** Time elapsed in seconds */
  elapsedTime: number;
  /** Total duration in seconds (default: 0.0667s = 4 frames @ 60fps) */
  duration: number;
}

/**
 * Stores all active panel animations for a board, keyed by grid position.
 * Attached to the board entity.
 */
export interface BoardAnimations {
  /** Map from "col,row" key to animation state */
  animations: Map<string, PanelAnimation>;
}

export const BoardAnimationsToken = createComponentToken<BoardAnimations>();

/** Helper to create a position key for the animations map */
export const positionKey = (col: number, row: number) => `${col},${row}`;

/** Standard swap animation duration: 4 frames at 60 FPS */
export const SWAP_DURATION = 4 / 60; // ~0.0667 seconds
