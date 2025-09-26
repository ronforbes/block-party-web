import type { PanelColor } from "../ecs/components/board";
import { Color } from "three";

type PanelPalette = Record<PanelColor, number>;

const palette: PanelPalette = {
  crimson: 0xd84a4a,
  amber: 0xf3a712,
  emerald: 0x2ecc71,
  azure: 0x1f8eed,
  violet: 0x8a2be2,
  rose: 0xff6fbf
};

export const getPanelColor = (color: PanelColor) => new Color(palette[color]);
