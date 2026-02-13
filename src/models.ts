import { Vec3 } from "./verts";

export interface Model {
  name: string
  vertices: Vec3[]
  faces: Array<number[]>
}

export async function loadModel(url: string): Promise<Model> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load model from ${url}: ${response.statusText}`);
  }
  const text = await response.text();

  const linesParsed = text.split('\n');
  const verts: Vec3[] = [];
  const faces = [];
  let name = "";
  for(const line of linesParsed) {
    if(line.startsWith('v ')) {
      const vertCoords = line.substring(2).split(" ").map(f => parseFloat(f));
      verts.push({
        x: vertCoords[0],
        y: vertCoords[1],
        z: vertCoords[2]
      })
    }

    if(line.startsWith("f ")) {
      faces.push(line.substring(2).split(" ").map(f => parseInt(f.split('/')[0]) - 1))
    }

    if(line.startsWith("o ")) {
      name = line.substring(2)
    }
  }

  return {
    name: name,
    vertices: verts,
    faces: faces
  }
}
