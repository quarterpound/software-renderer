import { loadModel, Model } from "./models";
import { vec2ToScreen } from "./screen";
import { add, crossProduct, project, rotateVec3ByXAxis, rotateVec3ByYAxis, rotateVec3ByZAxis, subtract, Vec2, Vec3 } from "./verts";

const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;

const WIDTH = 800;
const HEIGHT = 600;

const NEAR_CLIP = 0.1;
const MOVE_DISTANCE = 0.2;

canvas.width = WIDTH;
canvas.height = HEIGHT;

ctx.fillStyle = "black";
ctx.fillRect(0, 0, canvas.width, canvas.height);

const directionalKeys = {
  forward: false,
  backward: false,
  up: false,
  down: false,
  left: false,
  right: false,
}

const cameraPos: Vec3 = { x: 0, y: 0, z: 0 }
let cameraYaw = 0;
let cameraPitch = 0;

function drawPoint(vec: Vec2) {
  ctx.fillStyle = "green";
  const size = 3;
  ctx.fillRect(vec.x - size / 2, vec.y - size / 2, size, size);
}

function drawLines(verts: Vec2[]) {
  ctx.strokeStyle = "green";
  if (verts.length && verts.length > 1) {
    ctx.beginPath();
    ctx.moveTo(verts[0].x, verts[0].y);

    for (let i = 0; i < verts.length; i++) {
      const face = verts[i]
      ctx.lineTo(face.x, face.y)
    }

    ctx.lineWidth = 1;
    ctx.stroke();
  }
}


const models: Model[] = []

loadModel("/assets/monkey.obj").then((model) => {
  models.push(model);
})

let angle = 0;
let cullingEnabled = false;

const drawModel = (model: Model, angle: number) => {
  const rotatedVerts: Vec3[] = [];
  for (let i = 0; i < model.vertices.length; i++) {
    let vert = model.vertices[i];
    vert = rotateVec3ByYAxis(vert, angle);
    vert = subtract(vert, cameraPos)
    vert = rotateVec3ByYAxis(vert, -cameraYaw);
    vert = rotateVec3ByXAxis(vert, -cameraPitch);
    rotatedVerts.push(vert)
  }

  for (const face of model.faces) {
    const faceVectors = face.map(f => rotatedVerts[f]).filter(f => f.z > NEAR_CLIP);



    if (cullingEnabled) {
      const vert0 = faceVectors[0];
      const vert1 = faceVectors[1];
      const vert2 = faceVectors[2];

      if (vert0 && vert1 && vert2) {
        const edge1 = subtract(faceVectors[1], faceVectors[0])
        const edge2 = subtract(faceVectors[2], faceVectors[0])
        const cross = crossProduct(edge1, edge2);
        if (cross.z >= 0) {
          continue
        }
      }
    }


    drawLines(faceVectors.map(f => vec2ToScreen(project(f), WIDTH, HEIGHT)))
  }
}

let lastTime = performance.now();

canvas.addEventListener("click", async () => {
  await canvas.requestPointerLock();
});

function move() {
  const forwardX = Math.sin(cameraYaw) * Math.cos(cameraPitch);
  const forwardZ = Math.cos(cameraYaw) * Math.cos(cameraPitch);
  const forwardY = Math.sin(cameraPitch);

  const rightX = Math.cos(cameraYaw);
  const rightZ = -Math.sin(cameraYaw);

  if (directionalKeys.forward) {
    cameraPos.x += MOVE_DISTANCE * forwardX;
    cameraPos.z += MOVE_DISTANCE * forwardZ;
    cameraPos.y += MOVE_DISTANCE * forwardY;
  }

  if (directionalKeys.backward) {
    cameraPos.x -= MOVE_DISTANCE * forwardX;
    cameraPos.z -= MOVE_DISTANCE * forwardZ;
    cameraPos.y -= MOVE_DISTANCE * forwardY;
  }

  if (directionalKeys.left) {
    cameraPos.x -= MOVE_DISTANCE * rightX;
    cameraPos.z -= MOVE_DISTANCE * rightZ;
  }

  if (directionalKeys.right) {
    cameraPos.x += MOVE_DISTANCE * rightX;
    cameraPos.z += MOVE_DISTANCE * rightZ;
  }

  if (directionalKeys.up) {
    cameraPos.y += MOVE_DISTANCE;
  }
}

const drawElements: FrameRequestCallback = (time) => {
  const current = performance.now();
  const diff = (current - lastTime);
  lastTime = current;


  move()

  ctx.fillStyle = "black";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  angle -= 0.02;
  for (const model of models) {
    drawModel(model, 0)
  }

  requestAnimationFrame(drawElements);
}

document.onkeydown = (e) => {
  const key = e.key.toUpperCase();

  if (key === 'B') {
    cullingEnabled = !cullingEnabled;
  }
  if (key === 'A') directionalKeys.left = true;
  if (key === 'S') directionalKeys.backward = true;
  if (key === 'D') directionalKeys.right = true;
  if (key === 'W') directionalKeys.forward = true;
  if (key === 'C') directionalKeys.down = true;
}

document.onkeyup = (e) => {
  const key = e.key.toUpperCase();

  if (key === 'A') directionalKeys.left = false;
  if (key === 'S') directionalKeys.backward = false;
  if (key === 'D') directionalKeys.right = false;
  if (key === 'W') directionalKeys.forward = false;
  if (key === 'C') directionalKeys.down = false;
}

let prevMouse = null;

document.onmousemove = (e) => {
  cameraYaw += e.movementX * 0.002;
  cameraPitch += e.movementY * 0.002;
}

requestAnimationFrame(drawElements);


