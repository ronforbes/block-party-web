import {
  EdgesGeometry,
  LineBasicMaterial,
  LineSegments,
  PlaneGeometry,
  Scene
} from "three";
import type { CursorState } from "../ecs/components/cursor";
import type { BoardState } from "../ecs/components/board";
import { getBoardOffsets, PANEL_SPACING } from "./boardGeometry";

const CURSOR_DEPTH = 0.02;

export class CursorRenderer {
  private mesh: LineSegments | null = null;

  constructor(private readonly scene: Scene) {}

  mount(board: BoardState) {
    if (this.mesh) {
      return;
    }

    const width = PANEL_SPACING * 2 - 0.12;
    const height = PANEL_SPACING - 0.12;
    const plane = new PlaneGeometry(width, height);
    const edges = new EdgesGeometry(plane);
    plane.dispose();

    const material = new LineBasicMaterial({
      color: 0xffffff,
      linewidth: 1
    });

    const mesh = new LineSegments(edges, material);
    mesh.position.set(0, 0, CURSOR_DEPTH);
    mesh.renderOrder = 10;
    this.scene.add(mesh);
    this.mesh = mesh;
  }

  update(cursor: CursorState, board: BoardState) {
    if (!this.mesh) {
      this.mount(board);
    }
    if (!this.mesh) return;

    const { offsetX, offsetY } = getBoardOffsets(board);
    const x = (cursor.column + 0.5) * PANEL_SPACING - offsetX;
    const y = cursor.row * PANEL_SPACING - offsetY;
    this.mesh.position.set(x, y, CURSOR_DEPTH);
  }

  dispose() {
    if (!this.mesh) return;
    this.scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh = null;
  }
}
