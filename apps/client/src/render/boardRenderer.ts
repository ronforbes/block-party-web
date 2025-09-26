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
import { getPanelColor } from "./palette";
import { PANEL_SIZE, PANEL_SPACING, getBoardOffsets } from "./boardGeometry";

export class BoardRenderer {
  private mesh: InstancedMesh | null = null;

  constructor(private readonly scene: Scene) {}

  mount(board: BoardState) {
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
      const x = column * PANEL_SPACING - offsetX;
      const y = row * PANEL_SPACING - offsetY;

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
