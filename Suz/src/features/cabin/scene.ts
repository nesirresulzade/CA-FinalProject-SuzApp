import { createSeatView, installBatches } from "./seatView";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { addWings } from "./wings";
import { flightSky } from "./sky";
import { moldedPlastic, textile, seatLabel, cardPrint } from "./materials";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ROWS, seats, seatById, rowZ } from "../../shared/model";

declare global {
  interface Window {
    suzSeat?: (id: string) => void;
    ReactNativeWebView?: { postMessage: (s: string) => void };
  }
}
function notify(type: string) {
  window.ReactNativeWebView?.postMessage(type);
  if (parent !== window) parent.postMessage(type, "*");
}
function run() {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(93, 1, 0.025, 180);
  const gl = new T.WebGLRenderer({
    antialias: false,
    powerPreference: "high-performance",
  });
  const nativeRatio = Math.min(devicePixelRatio, 1.5);
  gl.setPixelRatio(nativeRatio);
  gl.toneMappingExposure = 1.13;
  document.body.appendChild(gl.domElement);
  const mat = (color: string, roughness = 0.73, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const ivory = mat("#efe8da"),
    trim = mat("#c8c2b4"),
    shell = moldedPlastic(),
    dark = mat("#253b3d"),
    metal = mat("#a7aea9", 0.34, 0.57),
    teal = mat("#103f49"),
    pocket = mat("#354e52");
  const fabric = textile(),
    carpet = mat("#39474b"),
    rail = mat("#677477");
  const box = new T.BoxGeometry(1, 1, 1),
    round = mergeVertices(new RoundedBoxGeometry(1, 1, 1, 2, 0.12));
  const batches = new Map<T.BufferGeometry, Map<T.Material, T.Matrix4[]>>();
  function part(
    g: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w = 1,
    h = 1,
    d = 1,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    let materials = batches.get(g);
    if (!materials) {
      materials = new Map();
      batches.set(g, materials);
    }
    let mtx = materials.get(m);
    if (!mtx) {
      mtx = [];
      materials.set(m, mtx);
    }
    const o = new T.Object3D();
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.rotation.set(rx, ry, rz);
    o.updateMatrix();
    mtx.push(o.matrix);
  }
  const start = -1.55,
    end = rowZ(24) + 1.55,
    front = start - 0.3,
    rear = end + 0.3,
    len = end - start,
    deckLength = rear - front + 0.12,
    mid = (start + end) / 2;
  part(box, carpet, 0, -0.05, mid, 3.62, 0.1, deckLength);
  const runner = mat("#4a595a");
  part(box, runner, 0, 0.006, mid, 0.47, 0.012, deckLength);
  for (const x of [-0.25, 0.25])
    part(box, rail, x, 0.014, mid, 0.012, 0.01, deckLength);
  const tray = shell,
    head = fabric,
    stitch = mat("#73918e"),
    badge = seatLabel(),
    safety = cardPrint(),
    plane = new T.PlaneGeometry(1, 1);
  for (const s of seats) {
    const { x, z } = s;
    part(round, fabric, x, 0.45, z, 0.452, 0.135, 0.56);
    part(round, teal, x, 0.88, z + 0.255, 0.452, 0.91, 0.105, 0.075);
    part(round, fabric, x, 0.89, z + 0.198, 0.438, 0.84, 0.085, 0.075);
    part(round, head, x, 1.3, z + 0.242, 0.389, 0.25, 0.124, 0.08);
    for (const dx of [-0.18, 0.18])
      part(box, stitch, x + dx, 1.29, z + 0.176, 0.004, 0.16, 0.003, 0.08);
    part(round, shell, x, 0.87, z + 0.313, 0.427, 0.72, 0.062, 0.075);
    part(plane, badge, x, 1.184, z + 0.372, 0.228, 0.057, 1, 0.075);
    part(plane, safety, x, 0.705, z + 0.366, 0.239, 0.104, 1, 0.08);
    part(round, dark, x, 0.93, z + 0.354, 0.367, 0.322, 0.019, 0.075);
    part(round, tray, x, 0.93, z + 0.367, 0.356, 0.307, 0.022, 0.075);
    part(round, metal, x, 1.105, z + 0.379, 0.058, 0.02, 0.015);
    part(round, pocket, x, 0.638, z + 0.349, 0.343, 0.113, 0.034, 0.08);
    part(round, metal, x, 0.285, z + 0.08, 0.05, 0.32, 0.27);
    part(round, dark, x, 0.094, z + 0.08, 0.18, 0.056, 0.34);
    for (const dx of [-0.22, 0.22])
      part(round, dark, x + dx, 0.645, z + 0.01, 0.036, 0.059, 0.4);
    part(round, metal, x + 0.1, 0.523, z + 0.02, 0.065, 0.014, 0.039, 0, 0.3);
    part(box, dark, x - 0.044, 0.522, z + 0.034, 0.22, 0.009, 0.028, 0, -0.12);
  }
  // Each cabin panel has a real opening. The window reveals the same exterior scene from every angle.
  function roundedPath(p: T.Path | T.Shape, w: number, h: number, r: number) {
    const l = -w / 2,
      b = -h / 2;
    p.moveTo(l + r, b);
    p.lineTo(-l - r, b);
    p.quadraticCurveTo(-l, b, -l, b + r);
    p.lineTo(-l, -b - r);
    p.quadraticCurveTo(-l, -b, -l - r, -b);
    p.lineTo(l + r, -b);
    p.quadraticCurveTo(l, -b, l, -b - r);
    p.lineTo(l, b + r);
    p.quadraticCurveTo(l, b, l + r, b);
    return p;
  }
  function extrude(s: T.Shape, d: number) {
    return new T.ExtrudeGeometry(s, {
      depth: d,
      bevelEnabled: false,
      curveSegments: 10,
    });
  }
  // Centre each aperture slightly forward of its passenger. Panel edges meet halfway
  // between neighbouring windows, even at the larger business and exit-row pitches.
  const windows = ROWS.map((r) => rowZ(r) + 0.06);
  const walls = new Map<string, T.ExtrudeGeometry>();
  function sidePanel(left: number, right: number) {
    const key = left.toFixed(5) + "/" + right.toFixed(5);
    const cached = walls.get(key);
    if (cached) return cached;
    const shape = new T.Shape();
    shape.moveTo(left, -1.14);
    shape.lineTo(right, -1.14);
    shape.lineTo(right, 0.77);
    shape.lineTo(left, 0.77);
    shape.closePath();
    shape.holes.push(roundedPath(new T.Path(), 0.356, 0.492, 0.143) as T.Path);
    const geo = extrude(shape, 0.035);
    walls.set(key, geo);
    return geo;
  }
  const ring = roundedPath(new T.Shape(), 0.408, 0.55, 0.164) as T.Shape;
  ring.holes.push(roundedPath(new T.Path(), 0.327, 0.454, 0.139) as T.Path);
  const rimGeo = extrude(ring, 0.031);
  const led = new T.MeshBasicMaterial({ color: "#fff0c9" });
  for (const side of [-1, 1]) {
    const angle = (-side * Math.PI) / 2;
    for (let i = 0; i < windows.length; i++) {
      const z = windows[i];
      const lo = i ? (windows[i - 1] + z) / 2 : mid - deckLength / 2;
      const hi =
        i + 1 < windows.length
          ? (windows[i + 1] + z) / 2
          : mid + deckLength / 2;
      const wallGeo = sidePanel(
        side === 1 ? lo - z : z - hi,
        side === 1 ? hi - z : z - lo,
      );
      part(wallGeo, ivory, side * 1.745, 1.12, z, 1, 1, 1, 0, angle);
      part(rimGeo, trim, side * 1.733, 1.12, z, 1, 1, 1, 0, angle);
    }
    part(round, trim, side * 1.67, 0.2, mid, 0.12, 0.42, len);
    for (let z = start + 0.52; z < end + 0.25; z += 1.05) {
      part(
        round,
        ivory,
        side * 1.2,
        1.866,
        z,
        0.81,
        0.377,
        1.046,
        0,
        0,
        side * 0.27,
      );
      part(
        round,
        trim,
        side * 0.864,
        1.825,
        z,
        0.105,
        0.25,
        1.035,
        0,
        0,
        side * 0.32,
      );
      part(round, metal, side * 1.006, 1.687, z, 0.095, 0.018, 0.147);
      part(round, led, side * 0.73, 2.011, z, 0.042, 0.024, 1.035);
      part(round, shell, side * 1.235, 1.641, z, 0.36, 0.026, 0.57);
      for (let j = 0; j < 3; j++)
        part(
          round,
          dark,
          side * (1.12 + j * 0.09),
          1.622,
          z,
          0.047,
          0.011,
          0.047,
        );
    }
  }
  // Vaulted ceiling and bulkheads close the model at both ends.
  const roof = new T.Shape();
  roof.moveTo(-1.75, 1.84);
  roof.quadraticCurveTo(0, 2.88, 1.75, 1.84);
  roof.lineTo(1.75, 1.94);
  roof.quadraticCurveTo(0, 2.98, -1.75, 1.94);
  roof.closePath();
  part(extrude(roof, deckLength), ivory, 0, 0, mid - deckLength / 2);
  // The bulkhead extends into the deck and roof along their entire cross section.
  const cap = new T.Shape();
  cap.moveTo(-1.77, -0.065);
  cap.lineTo(1.77, -0.065);
  cap.lineTo(1.77, 1.89);
  cap.quadraticCurveTo(0, 2.95, -1.77, 1.89);
  cap.closePath();
  const capGeo = extrude(cap, 0.09);
  for (const z of [front, rear]) {
    part(capGeo, ivory, 0, 0, z - 0.045);
    part(round, trim, 0, 1.0, z + (z < 0 ? 0.07 : -0.07), 0.68, 1.93, 0.05);
    part(
      round,
      dark,
      0.19,
      0.94,
      z + (z < 0 ? 0.11 : -0.11),
      0.11,
      0.024,
      0.025,
    );
  }
  addWings(scene);
  const updateDetails = installBatches(
    scene,
    batches,
    round,
    mergeVertices(new RoundedBoxGeometry(1, 1, 1, 1, 0.12)),
    box,
    new Set([fabric, pocket, tray]),
  );
  scene.add(new T.HemisphereLight("#fff8e9", "#8b9fa0", 1.46));
  const sun = new T.DirectionalLight("#fff2d1", 2.1);
  sun.position.set(-7, 8, 4);
  sun.target.position.set(0, 0, 10);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -14,
    right: 14,
    top: 13,
    bottom: -13,
    far: 40,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.normalBias = 0.013;
  sun.shadow.bias = -0.0004;
  scene.add(sun, sun.target);
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFSoftShadowMap;
  gl.shadowMap.autoUpdate = false;
  gl.shadowMap.needsUpdate = true;
  const fill = new T.DirectionalLight("#c3dfed", 0.64);
  fill.position.set(4, 2, 1);
  scene.add(fill);
  const view = createSeatView(gl, scene);
  const sky = flightSky(view.texture);
  const display = new T.Scene();
  display.add(sky.dome);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let occupied = "",
    captured = "";
  let yaw = 0,
    pitch = 0,
    desiredYaw = 0,
    desiredPitch = 0,
    dirty = true,
    alive = true;
  const aim = new T.Vector3();
  function choose(target: string) {
    const [id, focus] = target.split(":");
    const s = seatById[id];
    if (!s) return;
    const moved = occupied !== id;
    occupied = id;
    if (captured === id) notify("suz:shown:" + id);
    aim.set(s.x, 1.215, s.z + 0.085);
    camera.position.copy(aim);
    const windowView =
      focus === "window" || (focus !== "front" && "AF".includes(s.letter));
    desiredYaw = windowView
      ? -Math.sign(s.x) *
        (Math.PI / 2 +
          T.MathUtils.clamp(Math.atan2(11.9 - aim.z, 12.5), -0.33, 0.33))
      : -Math.sign(s.x) * 0.26;
    desiredPitch = -0.025;
    if (moved || reducedMotion.matches) {
      yaw = desiredYaw;
      pitch = desiredPitch;
    } else {
      desiredYaw =
        yaw +
        Math.atan2(Math.sin(desiredYaw - yaw), Math.cos(desiredYaw - yaw));
    }
    dirty = true;
  }
  window.suzSeat = choose;
  const msg = (e: Event) => {
    const data = (e as MessageEvent).data;
    if (typeof data === "string" && data.startsWith("seat:"))
      choose(data.slice(5));
  };
  window.addEventListener("message", msg);
  document.addEventListener("message", msg);
  let drag: { id: number; x: number; y: number } | null = null;
  gl.domElement.onpointerdown = (e) => {
    if (drag) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
    gl.domElement.setPointerCapture(e.pointerId);
  };
  gl.domElement.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    desiredYaw += (e.clientX - drag.x) * 0.007;
    desiredPitch = T.MathUtils.clamp(
      desiredPitch + (e.clientY - drag.y) * 0.005,
      -1.22,
      1.25,
    );
    drag.x = e.clientX;
    drag.y = e.clientY;
    dirty = true;
  };
  gl.domElement.onlostpointercapture =
    gl.domElement.onpointerup =
    gl.domElement.onpointercancel =
      (e: PointerEvent) => {
        if (e.pointerId === drag?.id) drag = null;
      };
  window.onkeydown = (e) => {
    if (e.key === "ArrowLeft") desiredYaw += 0.12;
    if (e.key === "ArrowRight") desiredYaw -= 0.12;
    if (e.key === "ArrowUp") desiredPitch = Math.min(1.25, desiredPitch + 0.1);
    if (e.key === "ArrowDown")
      desiredPitch = Math.max(-1.22, desiredPitch - 0.1);
    dirty = true;
  };
  const resize = () => {
    const w = Math.max(1, innerWidth),
      h = Math.max(1, innerHeight);
    gl.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    dirty = true;
  };
  window.addEventListener("resize", resize);
  resize();
  if (window === parent && !window.ReactNativeWebView) choose("12A");
  // Allow the native bridge / iframe to supply the real seat before capturing.
  setTimeout(() => {
    if (alive && !occupied) choose("12A");
  }, 350);
  let lastFrame = performance.now();
  let motionFrames = 0,
    slowFrames = 0,
    reduced = false;
  // Ignore the first frame after idling or moving to another seat. Only reduce
  // the drawing buffer for sustained missed frames, once per continuous pan.
  function balanceResolution(moving: boolean, elapsed: number) {
    if (!moving) {
      slowFrames = motionFrames = 0;
      if (reduced) gl.setPixelRatio(nativeRatio);
      reduced = false;
    } else if (!reduced && ++motionFrames > 2) {
      slowFrames = elapsed > 24 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames >= 4) {
        gl.setPixelRatio(Math.min(1, nativeRatio * 0.8));
        reduced = true;
      }
    }
  }
  function render(now: number) {
    if (!alive) return;
    requestAnimationFrame(render);
    if (document.hidden || !occupied) {
      lastFrame = now;
      return;
    }
    const elapsed = now - lastFrame;
    if (!dirty && (reducedMotion.matches || elapsed < 1000 / 24)) return;
    lastFrame = now;
    const entering = captured !== occupied;
    if (entering) {
      try {
        updateDetails(aim);
        view.capture(aim);
        captured = occupied;
      } catch {
        alive = false;
        notify("suz:error");
        return;
      }
    }
    const moving =
      !entering &&
      Math.abs(desiredYaw - yaw) + Math.abs(desiredPitch - pitch) > 0.0001;
    balanceResolution(moving, elapsed);
    sky.advance(
      reducedMotion.matches ? 0 : Math.min(elapsed / 1000, 0.15),
      reduced,
    );
    // Exponential damping in real time instead of a fixed fraction per frame.
    const smoothing = reducedMotion.matches
      ? 1
      : 1 - Math.exp(-Math.min(elapsed, 80) / (drag ? 27 : 52));
    yaw += (desiredYaw - yaw) * smoothing;
    pitch += (desiredPitch - pitch) * smoothing;
    camera.rotation.set(pitch, yaw, 0, "YXZ");
    gl.render(display, camera);
    if (entering) {
      const id = captured;
      requestAnimationFrame(() => {
        if (alive && occupied === id) notify("suz:shown:" + id);
      });
    }
    dirty =
      reduced ||
      Math.abs(desiredYaw - yaw) + Math.abs(desiredPitch - pitch) > 0.0001;
  }
  render(performance.now());
  gl.domElement.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    alive = false;
    notify("suz:error");
  });
  window.addEventListener(
    "pagehide",
    () => {
      alive = false;
      view.dispose();
      gl.dispose();
    },
    { once: true },
  );
  notify("suz:ready");
}
try {
  run();
} catch (error) {
  document.body.innerHTML = "<p>3D görünüş üçün WebGL 2 dəstəyi lazımdır.</p>";
  notify("suz:error");
}
