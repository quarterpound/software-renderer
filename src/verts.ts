export type Vec3 = {
  x: number,
  y: number,
  z: number
}
export type Vec2 = {
  x: number,
  y: number
}

export function project(v: Vec3): Vec2 {
  return {
    x: v.x / v.z,
    y: v.y / v.z
  }
}

export function rotateVec3ByXAxis({ x, y, z }: Vec3, angle: number): Vec3 {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  return {
    x,                            // unchanged
    y:  cos * y - sin * z,        // ← correct
    z:  sin * y + cos * z         // ← correct
  };
}

export function rotateVec3ByYAxis({ x, y, z }: Vec3, angle: number): Vec3 {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  return {
    x:  cos * x + sin * z,
    y,                            // unchanged
    z: -sin * x + cos * z
  };
}

export function rotateVec3ByZAxis({ x, y, z }: Vec3, angle: number): Vec3 {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  return {
    x: cos * x - sin * y,
    y: sin * x + cos * y,
    z                             // unchanged
  };
}

export function crossProduct(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x
  }
}

export function subtract(v2: Vec3, v1: Vec3): Vec3 {
  return {
    x: v2.x - v1.x,
    y: v2.y - v1.y,
    z: v2.z - v1.z
  }
}

export function add(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.x + b.x,
    y: a.y + b.y,
    z: a.z + b.z
  }
}
