import type { System } from "../ecs/system";
import type { World } from "../ecs/world";
import { CursorComponent } from "../ecs/components/cursor";
import { BoardComponent } from "../ecs/components/board";
import { swapPanels } from "../game/rules";

export class InputSystem implements System {
  private world: World | null = null;

  init(world: World) {
    this.world = world;
    window.addEventListener("keydown", this.onKeyDown);
  }

  dispose() {
    window.removeEventListener("keydown", this.onKeyDown);
  }

  update(_world: World, _deltaSeconds: number) {
    // no-op for now; reserved for future input smoothing/queues
  }

  private onKeyDown = (event: KeyboardEvent) => {
    if (!this.world) return;
    const key = event.key.toLowerCase();
    let handled = false;

    switch (key) {
      case "arrowleft":
        handled = this.applyMove(-1, 0);
        break;
      case "arrowright":
        handled = this.applyMove(1, 0);
        break;
      case "arrowup":
        handled = this.applyMove(0, 1);
        break;
      case "arrowdown":
        handled = this.applyMove(0, -1);
        break;
      case " ":
      case "enter":
        handled = this.handleSwap();
        break;
      default:
        break;
    }

    if (handled) {
      event.preventDefault();
    }
  };

  private applyMove(dx: number, dy: number) {
    if (!this.world) return false;
    const cursorEntry = this.world.query(CursorComponent)[0];
    if (!cursorEntry) return false;
    const { entity, value: cursor } = cursorEntry;
    const board = this.world.getComponent(cursor.board, BoardComponent);
    if (!board) return false;

    const maxColumn = Math.max(0, board.width - 2);
    const maxRow = Math.max(0, board.height - 1);

    const nextColumn = clamp(cursor.column + dx, 0, maxColumn);
    const nextRow = clamp(cursor.row + dy, 0, maxRow);

    if (nextColumn === cursor.column && nextRow === cursor.row) {
      return false;
    }

    this.world.setComponent(entity, CursorComponent, {
      ...cursor,
      column: nextColumn,
      row: nextRow
    });
    return true;
  }

  private handleSwap(): boolean {
    if (!this.world) return false;
    const cursorEntry = this.world.query(CursorComponent)[0];
    if (!cursorEntry) return false;
    const { value: cursor } = cursorEntry;
    const board = this.world.getComponent(cursor.board, BoardComponent);
    if (!board) return false;

    const swapped = swapPanels(board, cursor.column, cursor.row);
    if (swapped === board) {
      return false;
    }

    this.world.setComponent(cursor.board, BoardComponent, swapped);
    return true;
  }
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
