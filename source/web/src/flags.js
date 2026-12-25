import * as THREE from "three";

// Rest dimensions and attachment height from SM_FlagPole in build_exterior.py.
const ft = .3048, width = 11 * ft, height = 5.8 * ft, bottom = 32 * ft;
const cols = 60, rows = 26;

// Keep the stars, seams and stripes on the same continuous sheet. The back
// naturally shows the reverse and the mip chain keeps the stars stable far away.
export function flagPattern() {
  const canvas = document.createElement("canvas");
  const w = canvas.width = 2048, h = canvas.height = 1078;
  const ctx = canvas.getContext("2d");
  const ivory = "#eeeef0", stripe = h / 13, canton = w * .4;
  ctx.fillStyle = ivory;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#ac3640";
  for (let j = 0; j < 13; j += 2) ctx.fillRect(0, j * stripe, w, stripe);
  ctx.fillStyle = "#2b4067";
  ctx.fillRect(0, 0, canton, stripe * 7);
  ctx.fillStyle = ivory;
  for (let row = 0; row < 9; row++) {
    for (let col = row % 2; col < 11; col += 2) {
      const x = (col + 1) * canton / 12, y = (row + 1) * stripe * .7;
      ctx.beginPath();
      for (let j = 0; j < 10; j++) {
        const a = j * Math.PI / 5, r = j % 2 ? 13 : 33;
        ctx.lineTo(x + Math.sin(a) * r, y - Math.cos(a) * r);
      }
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = "#e6e0ce";
  ctx.fillRect(0, 0, 23, h);
  ctx.setLineDash([4, 3]);
  for (let j = 1; j < 13; j++) {
    const start = j < 7 ? canton : 0;
    ctx.fillStyle = "rgba(24,12,8,.17)";
    ctx.fillRect(start, stripe * j - 2, w, 3);
    ctx.strokeStyle = "rgba(255,242,209,.44)";
    ctx.beginPath();
    ctx.moveTo(start, stripe * j + 2);
    ctx.lineTo(w, stripe * j + 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(53,40,31,.5)";
  for (const inset of [6, 11, 16]) ctx.strokeRect(inset, inset, w - 2 * inset, h - 2 * inset);
  for (const y of [14, h - 14]) {
    ctx.beginPath();
    ctx.arc(12, y, 6, 0, 2 * Math.PI);
    ctx.fillStyle = "#514538";
    ctx.fill();
    ctx.setLineDash([]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#b39360";
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(canvas);
  t.flipY = false;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function plazaFlags(scene, placements, material) {
  const sheets = placements.map((matrix, i) => {
    const geometry = new THREE.PlaneGeometry(width, height, cols, rows);
    for (const name of ["position", "normal"]) geometry.attributes[name].setUsage(THREE.DynamicDrawUsage);
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(width / 2, bottom + height / 2, 0), width);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.applyMatrix4(matrix);
    mesh.name = "Plaza flag " + (i + 1);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.layers.enable(2); // moving shadow pass
    scene.add(mesh);
    return mesh;
  });

  // Integrate the tangent along each row. The hem pulls inward as folds
  // deepen, keeping each strip at its rest length. All hoist vertices stay put.
  function bend(g, t, phase, gust) {
    const pos = g.attributes.position;
    const flutter = t * 4.6 + phase + .42 * Math.sin(t * 1.73 + phase);
    const droop = .39 - .21 * gust;
    for (let j = 0; j <= rows; j++) {
      const v = j / rows;
      let x = .2 * ft, y = bottom + (1 - v) * height, z = 0;
      for (let i = 0; i <= cols; i++) {
        pos.setXYZ(j * (cols + 1) + i, x, y, z);
        const u = (i + .5) / cols;
        const wave = 9.7 * u - flutter + 1.28 * v + .36 * Math.sin(5 * u + 4 * v - t * 2);
        // Diagonal creases from the two ties and faster ripples at the fly.
        const crease = 44 * u + 15 * v + 3 * Math.sin(8 * v + phase) - flutter * 2;
        const angle = (.32 + .46 * u) * Math.sin(wave)
          + .23 * Math.sin(2.21 * wave - 4.2 * v + phase)
          + .17 * u * Math.sin(36 * u + 6 * v - flutter * 2.65)
          + (.055 + .065 * u) * Math.sin(crease)
          + .13 * (1 - u) ** 3 * Math.cos(29 * u - 23 * v + phase)
          + .12 * Math.sin(.93 * t + phase);
        const pitch = -droop * (1.6 * u + .26 * v) + .14 * Math.sin(wave - 2 * v)
          + .16 * u * u * Math.cos(2 * wave + v)
          + .065 * u * Math.sin(crease - 2 * v);
        const ds = width / cols, run = ds * Math.cos(pitch);
        x += run * Math.cos(angle);
        y += ds * Math.sin(pitch);
        z += run * Math.sin(angle);
      }
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
  }
  let last = -Infinity;
  return (t, camera) => {
    const near = camera.position.distanceToSquared(sheets[0].position) < 120 ** 2;
    if (Math.abs(t - last) < (near ? 1 / 60 : 1 / 12)) return;
    last = t;
    const gust = .5 + .32 * Math.sin(t * 1.07) + .18 * Math.sin(t * 2.14);
    sheets.forEach((sheet, i) => bend(sheet.geometry, t, 2.12 * i, gust));
  };
}
