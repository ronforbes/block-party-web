import { createComponentToken } from "../component";

export interface Transform {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
}

export const TransformComponent = createComponentToken<Transform>("transform");

export const createIdentityTransform = (): Transform => ({
  position: [0, 0, 0],
  rotation: [0, 0, 0],
  scale: [1, 1, 1]
});
