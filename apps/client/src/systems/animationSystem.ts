import type { World } from "../ecs/world";
import { BoardAnimationsToken } from "../ecs/components/panelAnimation";

/**
 * Updates panel animations and removes them when complete.
 *
 * This system:
 * - Increments animation elapsed time based on delta time
 * - Removes animations from the map when duration is reached
 * - The actual position interpolation happens in the renderer
 */
export const createAnimationSystem = (world: World) => {
  return (deltaTime: number) => {
    const entities = world.getEntitiesWithComponent(BoardAnimationsToken);

    for (const entity of entities) {
      const boardAnims = world.getComponent(entity, BoardAnimationsToken);
      if (!boardAnims) continue;

      // Update all animations and collect completed ones
      const keysToRemove: string[] = [];

      for (const [key, animation] of boardAnims.animations) {
        animation.elapsedTime += deltaTime;

        if (animation.elapsedTime >= animation.duration) {
          keysToRemove.push(key);
        }
      }

      // Remove completed animations
      for (const key of keysToRemove) {
        boardAnims.animations.delete(key);
      }
    }
  };
};
