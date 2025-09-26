import { World } from "../ecs/world";
import {
  BoardComponent,
  BoardState,
  BoardCell,
  BOARD_COLUMNS,
  BOARD_TOTAL_ROWS,
  createEmptyBoard,
  PanelColor,
  toIndex
} from "../ecs/components/board";
import { TransformComponent, createIdentityTransform } from "../ecs/components/transform";

const STATIC_VISIBLE_ROWS: Array<Array<PanelColor | null>> = [
  ["crimson", "emerald", "azure", "violet", "amber", "rose"],
  ["emerald", "azure", "violet", "amber", "rose", "crimson"],
  ["azure", "violet", "amber", "rose", "crimson", "emerald"],
  ["violet", "amber", "rose", "crimson", "emerald", "azure"],
  ["amber", "rose", "crimson", "emerald", "azure", "violet"],
  ["rose", "crimson", "emerald", "azure", "violet", "amber"],
  ["crimson", "crimson", "emerald", "emerald", "azure", "azure"],
  ["violet", "violet", "amber", "amber", "rose", "rose"],
  ["crimson", null, "emerald", null, "azure", null],
  [null, "violet", null, "amber", null, "rose"],
  ["crimson", "emerald", "azure", "violet", "amber", "rose"],
  ["emerald", "azure", "violet", "amber", "rose", "crimson"]
];

const createBoardCells = (): BoardState => {
  const board = createEmptyBoard();
  const startRow = BOARD_TOTAL_ROWS - STATIC_VISIBLE_ROWS.length;

  STATIC_VISIBLE_ROWS.forEach((row, rowIdx) => {
    row.forEach((color, column) => {
      if (!color) return;
      const y = startRow + rowIdx;
      const index = toIndex(column, y, BOARD_COLUMNS);
      board.cells[index] = createPanelCell(color);
    });
  });

  return board;
};

const createPanelCell = (color: PanelColor): BoardCell => ({
  kind: "panel",
  color,
  height: 1
});

export const spawnStaticBoard = (world: World) => {
  const entity = world.createEntity();
  const board = createBoardCells();
  world.setComponent(entity, BoardComponent, board);
  world.setComponent(entity, TransformComponent, {
    ...createIdentityTransform(),
    position: [0, 0, 0]
  });
  return { entity, board };
};
