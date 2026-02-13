import { Vec2 } from "./verts";

export function vec2ToScreen(v: Vec2, width: number, height: number): Vec2 {

  return {
    x: (1 + v.x) * width / 2,
    y: (1 - v.y) * height / 2
  }
}


// -1, 1
// 1, -1