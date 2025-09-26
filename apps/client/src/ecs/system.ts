import type { World } from "./world";

export interface System {
  init?(world: World): void;
  update(world: World, deltaSeconds: number): void;
  dispose?(): void;
}

export class SystemRunner {
  private readonly systems: System[] = [];
  private world: World;

  constructor(world: World) {
    this.world = world;
  }

  add(system: System) {
    system.init?.(this.world);
    this.systems.push(system);
  }

  update(deltaSeconds: number) {
    for (const system of this.systems) {
      system.update(this.world, deltaSeconds);
    }
  }

  dispose() {
    for (const system of this.systems) {
      system.dispose?.();
    }
  }
}
