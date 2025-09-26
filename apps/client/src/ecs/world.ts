import type { ComponentToken } from "./component";

export type Entity = number;

type StoreMap = Map<Entity, unknown>;

export class World {
  private nextEntityId: Entity = 1;
  private stores = new Map<symbol, StoreMap>();

  createEntity(): Entity {
    return this.nextEntityId++;
  }

  setComponent<T>(entity: Entity, token: ComponentToken<T>, value: T): T {
    const store = this.ensureStore(token);
    store.set(entity, value);
    return value;
  }

  getComponent<T>(entity: Entity, token: ComponentToken<T>): T | undefined {
    const store = this.stores.get(token.key);
    return store?.get(entity) as T | undefined;
  }

  removeComponent<T>(entity: Entity, token: ComponentToken<T>): void {
    const store = this.stores.get(token.key);
    store?.delete(entity);
  }

  query<T>(token: ComponentToken<T>): Array<{ entity: Entity; value: T }> {
    const store = this.ensureStore(token);
    const entries: Array<{ entity: Entity; value: T }> = [];
    store.forEach((value, entity) => {
      entries.push({ entity, value: value as T });
    });
    return entries;
  }

  private ensureStore<T>(token: ComponentToken<T>): StoreMap {
    if (!this.stores.has(token.key)) {
      this.stores.set(token.key, new Map());
    }
    return this.stores.get(token.key)!;
  }
}
