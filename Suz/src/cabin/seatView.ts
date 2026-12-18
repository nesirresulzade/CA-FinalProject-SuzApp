import * as T from "three";

// The passenger can rotate but never moves while occupying one seat. Bake the
// view-dependent lighting from that exact eye position, leaving the glazing clear.
export function createSeatView(renderer: T.WebGLRenderer, cabin: T.Scene) {
  const memory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;
  const compact =
    (memory !== undefined && memory <= 4) || navigator.hardwareConcurrency <= 4;
  const side = Math.min(
    renderer.capabilities.maxCubemapSize,
    Math.max(
      640,
      Math.min(
        compact ? 768 : 1024,
        Math.ceil(
          (Math.max(innerWidth, innerHeight) *
            Math.min(devicePixelRatio, 1.25)) /
            128,
        ) * 128,
      ),
    ),
  );
  const target = new T.WebGLCubeRenderTarget(side, {
    type: T.UnsignedByteType,
    format: T.RGBAFormat,
    generateMipmaps: false,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
  });
  const probe = new T.CubeCamera(0.025, 60, target);
  renderer.setClearColor(0, 0);
  // Three disables display transforms for offscreen targets. Bake the original
  // ACES exposure into the 8-bit map so rotation only needs a single lookup.
  const materials = new Set<T.Material>();
  cabin.traverse((obj) => {
    if (!(obj instanceof T.Mesh)) return;
    for (const mat of Array.isArray(obj.material)
      ? obj.material
      : [obj.material])
      materials.add(mat);
  });
  for (const mat of materials) {
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader =
        "#include <tonemapping_pars_fragment>\n" +
        shader.fragmentShader.replace(
          "#include <tonemapping_fragment>",
          "gl_FragColor = sRGBTransferOETF(vec4(ACESFilmicToneMapping(gl_FragColor.rgb), gl_FragColor.a));",
        );
    };
  }
  return {
    texture: target.texture,
    capture(eye: T.Vector3) {
      probe.position.copy(eye);
      probe.update(renderer, cabin);
    },
    dispose: () => target.dispose(),
  };
}

// Bucket rounded parts by distance only on a seat change. During a pan none
// of the instance buffers are touched. Keep the original geometry nearby.
export function installBatches(
  scene: T.Scene,
  batches: Map<T.BufferGeometry, Map<T.Material, T.Matrix4[]>>,
  round: T.BufferGeometry,
  medium: T.BufferGeometry,
  box: T.BufferGeometry,
  casters: Set<T.Material>,
) {
  const updates: ((eye: T.Vector3) => void)[] = [];
  for (const [geometry, materials] of batches) {
    for (const [material, matrices] of materials) {
      function batch(g: T.BufferGeometry) {
        const mesh = new T.InstancedMesh(g, material, matrices.length);
        mesh.castShadow = casters.has(material);
        mesh.receiveShadow = true;
        mesh.matrixAutoUpdate = false;
        // Nearby surfaces write depth before more distant seats and panels.
        mesh.renderOrder = g === round ? -3 : g === medium ? -2 : -1;
        scene.add(mesh);
        return mesh;
      }
      const near = batch(geometry);
      if (geometry !== round || matrices.length < 12) {
        matrices.forEach((m, i) => near.setMatrixAt(i, m));
        near.computeBoundingSphere();
        continue;
      }
      const middle = batch(medium),
        far = batch(box);
      const levels = [near, middle, far];
      updates.push((eye) => {
        for (const mesh of levels) mesh.count = 0;
        for (const matrix of matrices) {
          const e = matrix.elements;
          const distance2 = (e[12] - eye.x) ** 2 + (e[14] - eye.z) ** 2;
          const mesh =
            distance2 < 2.89 ? near : distance2 < 12.25 ? middle : far;
          mesh.setMatrixAt(mesh.count++, matrix);
        }
        for (const mesh of levels) {
          mesh.visible = mesh.count > 0;
          if (!mesh.visible) continue;
          mesh.instanceMatrix.needsUpdate = true;
          mesh.computeBoundingSphere();
        }
      });
    }
  }
  return (eye: T.Vector3) => updates.forEach((update) => update(eye));
}
