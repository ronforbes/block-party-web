import { World } from "../ecs/world";
import { CursorComponent, type CursorState } from "../ecs/components/cursor";
import { TransformComponent, createIdentityTransform } from "../ecs/components/transform";
import type { Entity } from "../ecs/world";
import { BOARD_BUFFER_ROWS } from "../ecs/components/board";

interface SpawnCursorOptions {
  initialColumn?: number;
  initialRow?: number;
}

export const spawnCursor = (
  world: World,
  boardEntity: Entity,
  { initialColumn = 2, initialRow = BOARD_BUFFER_ROWS }: SpawnCursorOptions = {}
) => {
  const entity = world.createEntity();
  const cursor: CursorState = {
    board: boardEntity,
    column: initialColumn,
    row: initialRow
  };

  world.setComponent(entity, CursorComponent, cursor);
  world.setComponent(entity, TransformComponent, {
    ...createIdentityTransform(),
    position: [0, 0, 0]
  });

  return { entity, cursor };
};
