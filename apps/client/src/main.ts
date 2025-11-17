import {
  AmbientLight,
  Color,
  DirectionalLight,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer
} from "three";
import { World } from "./ecs/world";
import { spawnStaticBoard } from "./game/staticBoard";
import { BoardRenderer } from "./render/boardRenderer";
import { spawnCursor } from "./game/cursor";
import { CursorRenderer } from "./render/cursorRenderer";
import { SystemRunner } from "./ecs/system";
import { InputSystem } from "./systems/inputSystem";
import { createAnimationSystem } from "./systems/animationSystem";
import { BoardComponent } from "./ecs/components/board";
import { CursorComponent } from "./ecs/components/cursor";
import { BoardAnimationsToken } from "./ecs/components/panelAnimation";
import "./style.css";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Root element not found");
}

const world = new World();
const { entity: boardEntity, board } = spawnStaticBoard(world);
const { entity: cursorEntity } = spawnCursor(world, boardEntity);

const systems = new SystemRunner(world);
systems.add(new InputSystem());
systems.addFunction(createAnimationSystem(world));

const scene = new Scene();
scene.background = new Color(0x0f1118);

const camera = new PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 18);
camera.lookAt(0, 0, 0);

const renderer = new WebGLRenderer({ antialias: true });
renderer.outputColorSpace = SRGBColorSpace;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
root.appendChild(renderer.domElement);

const ambient = new AmbientLight(0xffffff, 0.7);
scene.add(ambient);

const keyLight = new DirectionalLight(0xffffff, 1.1);
keyLight.position.set(4, 6, 10);
scene.add(keyLight);

const fillLight = new DirectionalLight(0xffffff, 0.6);
fillLight.position.set(-6, -4, 8);
scene.add(fillLight);

const boardRenderer = new BoardRenderer(scene);
boardRenderer.mount(board);

const cursorRenderer = new CursorRenderer(scene);
cursorRenderer.mount(board);

const onResize = () => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
};

window.addEventListener("resize", onResize);

let lastTime = performance.now();

const renderLoop = (time: number) => {
  const delta = (time - lastTime) / 1000;
  lastTime = time;

  systems.update(delta);

  const latestBoard = world.getComponent(boardEntity, BoardComponent);
  const animations = world.getComponent(boardEntity, BoardAnimationsToken);

  // Re-mount board every frame during animations, or when board state changes
  if (latestBoard) {
    boardRenderer.mount(latestBoard, animations);
  }

  const cursorState = world.getComponent(cursorEntity, CursorComponent);
  if (cursorState && latestBoard) {
    cursorRenderer.update(cursorState, latestBoard);
  }

  renderer.render(scene, camera);
  requestAnimationFrame(renderLoop);
};

requestAnimationFrame(renderLoop);
