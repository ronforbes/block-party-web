import {
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  PlaneGeometry,
  Scene,
  DoubleSide,
  DynamicDrawUsage
} from "three";
import type { BoardState } from "../ecs/components/board";
import type { BoardAnimations } from "../ecs/components/panelAnimation";
import { positionKey } from "../ecs/components/panelAnimation";
import { getPanelColor } from "./palette";
import { PANEL_SIZE, PANEL_SPACING, getBoardOffsets } from "./boardGeometry";

/**
 * Linear interpolation helper
 */
const lerp = (start: number, end: number, t: number): number => {
  return start + (end - start) * t;
};

export class BoardRenderer {
  private mesh: InstancedMesh | null = null;

  constructor(private readonly scene: Scene) {}

  mount(board: BoardState, animations?: BoardAnimations) {
    this.dispose();

    const panelCount = board.cells.reduce(
      (count, cell) => (cell.kind === "panel" && cell.color ? count + 1 : count),
      0
    );

    if (panelCount === 0) {
      return;
    }

    const geometry = new PlaneGeometry(PANEL_SIZE, PANEL_SIZE);
    const material = new MeshStandardMaterial({
      color: 0xffffff,
      side: DoubleSide
    });

    const mesh = new InstancedMesh(geometry, material, panelCount);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.castShadow = false;
    mesh.receiveShadow = false;

    const { offsetX, offsetY } = getBoardOffsets(board);
    const tempMatrix = new Matrix4();

    let instanceIndex = 0;
    board.cells.forEach((cell, index) => {
      if (cell.kind !== "panel" || !cell.color) {
        return;
      }
      const column = index % board.width;
      const row = Math.floor(index / board.width);

      // Check if this panel has an active animation
      let x = column * PANEL_SPACING - offsetX;
      let y = row * PANEL_SPACING - offsetY;

      if (animations) {
        const key = positionKey(column, row);
        const animation = animations.animations.get(key);

        if (animation) {
          // Interpolate between from and to positions
          const t = Math.min(animation.elapsedTime / animation.duration, 1);
          const fromX = animation.fromCol * PANEL_SPACING - offsetX;
          const fromY = animation.fromRow * PANEL_SPACING - offsetY;
          const toX = animation.toCol * PANEL_SPACING - offsetX;
          const toY = animation.toRow * PANEL_SPACING - offsetY;

          x = lerp(fromX, toX, t);
          y = lerp(fromY, toY, t);
        }
      }

      tempMatrix.makeTranslation(x, y, 0);
      mesh.setMatrixAt(instanceIndex, tempMatrix);
      mesh.setColorAt(instanceIndex, getPanelColor(cell.color));
      instanceIndex += 1;
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    this.scene.add(mesh);
    this.mesh = mesh;
  }

  dispose() {
    if (!this.mesh) return;
    this.scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    const materials = Array.isArray(this.mesh.material)
      ? this.mesh.material
      : [this.mesh.material];
    materials.forEach((mat) => mat.dispose());
    this.mesh = null;
  }
}
