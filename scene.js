// The 3D neighbourhood on the landing page.
// It plays one example day: when solar power is higher than the homes need,
// the extra power flows backwards to the grid and a warning appears.

const stage = find("neighbourhood");
const slider = find("hour");
const playButton = find("play");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- The example day ----------

const bump = (hour, centre, width) => Math.exp(-(((hour - centre) / width) ** 2));
const solarAt = hour => (hour > 6 && hour < 20 ? 82 * Math.sin(Math.PI * (hour - 6) / 14) ** 1.6 : 0);
const demandAt = hour => 18 + 7 * bump(hour, 8, 1.6) + 24 * bump(hour, 19, 2.2);

function showDay(hour) {
  const solar = solarAt(hour);
  const demand = demandAt(hour);
  const backwards = solar > demand;
  const minutes = Math.floor(hour * 4) * 15;

  find("clock").textContent = `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
  find("solar-now").textContent = `${Math.round(solar)} kW`;
  find("demand-now").textContent = `${Math.round(demand)} kW`;
  find("solar-bar").style.width = `${solar / 0.85}%`;
  find("demand-bar").style.width = `${demand / 0.85}%`;
  find("status").textContent = backwards ? "Warning: power is flowing backwards" : "Normal: homes are using grid power";
  find("story").classList.toggle("warning", backwards);
  find("grid-label").classList.toggle("warning", backwards);
  find("grid-label").textContent = backwards ? "Too much power" : "Local grid";
  document.querySelector(".hero").style.setProperty("--day", Math.max(0, Math.sin(Math.PI * (hour - 5.5) / 15)).toFixed(3));
}

// ---------- The 3D world ----------

function buildWorld() {
  const renderer = new THREE.WebGLRenderer({ canvas: stage, antialias: true, alpha: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const world = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const paint = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...extra });

  function add(shape, material, x, y, z, parent = world) {
    const mesh = new THREE.Mesh(shape, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // Rounded block of land
  function slab(width, depth, height, corner) {
    const [w, d] = [width / 2, depth / 2];
    const outline = new THREE.Shape();
    outline.moveTo(-w + corner, -d);
    outline.lineTo(w - corner, -d).quadraticCurveTo(w, -d, w, -d + corner);
    outline.lineTo(w, d - corner).quadraticCurveTo(w, d, w - corner, d);
    outline.lineTo(-w + corner, d).quadraticCurveTo(-w, d, -w, d - corner);
    outline.lineTo(-w, -d + corner).quadraticCurveTo(-w, -d, -w + corner, -d);
    const shape = new THREE.ExtrudeGeometry(outline, { depth: height, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3, curveSegments: 12 });
    return shape.rotateX(-Math.PI / 2);
  }
  add(slab(19, 9.6, 0.5, 1.1), paint("#2c2b36"), 0, -0.75, 0);
  add(slab(18.5, 9.1, 0.1, 1), paint("#4f8f58"), 0, -0.17, 0);
  add(new THREE.BoxGeometry(18.6, 0.02, 1.5), paint("#3d3f4a"), 0, 0.02, 0.15);
  for (let x = -8.4; x < 9; x += 1.4) add(new THREE.BoxGeometry(0.6, 0.02, 0.07), paint("#e9e4d2"), x, 0.04, 0.15);

  // Solar panel picture: dark blue cells with thin silver lines
  const cells = document.createElement("canvas");
  cells.width = 256;
  cells.height = 160;
  const pen = cells.getContext("2d");
  pen.fillStyle = "#b9d3e6";
  pen.fillRect(0, 0, 256, 160);
  for (let x = 0; x < 6; x++) {
    for (let y = 0; y < 4; y++) {
      pen.fillStyle = (x + y) % 2 ? "#12386b" : "#174680";
      pen.fillRect(x * 42.6 + 2, y * 40 + 2, 38.6, 36);
    }
  }
  const panelPicture = new THREE.CanvasTexture(cells);
  panelPicture.colorSpace = THREE.SRGBColorSpace;
  const panelPaint = new THREE.MeshStandardMaterial({ map: panelPicture, roughness: 0.25, metalness: 0.35 });

  const windowPaint = new THREE.MeshStandardMaterial({ color: "#7d8a99", emissive: "#ffc163", emissiveIntensity: 0 });
  const roofShape = new THREE.ExtrudeGeometry(
    new THREE.Shape([new THREE.Vector2(-1.12, 0), new THREE.Vector2(1.12, 0), new THREE.Vector2(0, 0.95)]),
    { depth: 2.5, bevelEnabled: false }
  ).translate(0, 0, -1.25).rotateY(Math.PI / 2);
  const slope = Math.atan(0.95 / 1.12);

  function home(x, z, wall, roof, hasPanels) {
    const house = new THREE.Group();
    house.position.set(x, 0, z);
    add(new THREE.BoxGeometry(2.2, 1.25, 1.85), paint(wall), 0, 0.62, 0, house);
    add(roofShape, paint(roof), 0, 1.25, 0, house);
    add(new THREE.BoxGeometry(0.42, 0.8, 0.05), paint("#5a3d2e"), 0, 0.42, 0.94, house);
    for (const side of [-0.68, 0.68]) add(new THREE.BoxGeometry(0.46, 0.46, 0.05), windowPaint, side, 0.7, 0.94, house);
    if (hasPanels) {
      const panel = add(new THREE.BoxGeometry(2.05, 0.06, 1.12), panelPaint, 0, 1.25 + 0.5, 0.6, house);
      panel.rotation.x = slope;
    }
    world.add(house);
  }
  const homes = [
    [-6.4, -2.7, "#f2e3c6", "#b5523b", true], [-2.2, -2.7, "#dfe8ea", "#5b6478", true], [2, -2.7, "#f0d3bd", "#8c4a3a", false],
    [-4.4, 3, "#e6ecdc", "#5b6478", true], [-0.2, 3, "#f5ead2", "#b5523b", true], [4, 3, "#dfe8ea", "#8c4a3a", true]
  ];
  homes.forEach(details => home(...details));

  for (const [x, z, size] of [[-8.3, -3.2, 1], [-4.3, -3.6, 0.8], [-0.1, -3.6, 1], [-7.7, 3, 1.1], [-2.3, 3.7, 0.7], [1.9, 3.8, 0.8], [6.8, 3.4, 1], [4.4, -3.5, 0.9]]) {
    add(new THREE.CylinderGeometry(0.07, 0.1, 0.7), paint("#6b4a35"), x, 0.35, z);
    add(new THREE.IcosahedronGeometry(0.62 * size, 1), paint("#3f9a5e", { flatShading: true }), x, 0.75 + 0.45 * size, z);
  }

  // Local transformer, where the neighbourhood meets the grid
  const grid = new THREE.Vector3(7, 0, -2.3);
  add(new THREE.BoxGeometry(2.3, 0.12, 2), paint("#8d909c"), grid.x, 0.06, grid.z);
  add(new THREE.BoxGeometry(1.4, 1.3, 1.1), paint("#717a8d", { metalness: 0.4, roughness: 0.45 }), grid.x, 0.78, grid.z);
  for (let i = 0; i < 6; i++) add(new THREE.BoxGeometry(0.07, 1, 0.16), paint("#565e70"), grid.x - 0.55 + i * 0.22, 0.75, grid.z + 0.62);
  for (const side of [-0.42, 0, 0.42]) add(new THREE.CylinderGeometry(0.06, 0.11, 0.55), paint("#c9b19b"), grid.x + side, 1.7, grid.z);
  const beacon = add(new THREE.SphereGeometry(0.17, 20, 14), new THREE.MeshBasicMaterial({ color: "#58e0b0" }), grid.x + 0.45, 1.55, grid.z + 0.42);
  beacon.castShadow = false;
  const alarm = new THREE.PointLight("#ff3b2f", 0, 7);
  alarm.position.set(grid.x, 2.3, grid.z + 1.4);
  world.add(alarm);

  // Poles and wires
  const wirePaint = paint("#15161c");
  const wires = [];
  function wire(points, thickness) {
    const curve = new THREE.CatmullRomCurve3(points);
    world.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, thickness, 6), wirePaint));
    wires.push(curve);
  }
  const poles = [-7.6, -3.3, 1, 5.3];
  const line = [];
  poles.forEach((x, i) => {
    add(new THREE.CylinderGeometry(0.08, 0.11, 3.3), paint("#7a5a43"), x, 1.65, -0.95);
    add(new THREE.BoxGeometry(0.12, 0.12, 1.1), paint("#7a5a43"), x, 3.05, -0.95);
    if (i) line.push(new THREE.Vector3((x + poles[i - 1]) / 2, 2.8, -0.95));
    line.push(new THREE.Vector3(x, 3.15, -0.95));
  });
  line.push(new THREE.Vector3(6.4, 2.5, -1.6), new THREE.Vector3(grid.x, 1.98, grid.z));
  wire(line, 0.035);
  for (const [x, z] of homes) {
    const pole = poles.reduce((near, now) => (Math.abs(now - x) < Math.abs(near - x) ? now : near));
    wire([new THREE.Vector3(x, 2.2, z), new THREE.Vector3((x + pole) / 2, 2.45, (z - 0.95) / 2), new THREE.Vector3(pole, 3.1, -0.95)], 0.02);
  }

  // Soft round light, used for the sun and the moving power
  const soft = document.createElement("canvas");
  soft.width = soft.height = 128;
  const brush = soft.getContext("2d");
  const fade = brush.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, "rgba(255,255,255,1)");
  fade.addColorStop(0.25, "rgba(255,255,255,.55)");
  fade.addColorStop(1, "rgba(255,255,255,0)");
  brush.fillStyle = fade;
  brush.fillRect(0, 0, 128, 128);
  const softPicture = new THREE.CanvasTexture(soft);
  function light(color, size) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: softPicture, color, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    sprite.scale.setScalar(size);
    world.add(sprite);
    return sprite;
  }

  // Power moving along the wires
  const sparks = [];
  wires.forEach((curve, i) => {
    const count = i ? 4 : 20;
    for (let n = 0; n < count; n++) sparks.push({ curve, start: n / count, speed: i ? 0.22 : 0.05, sprite: light("#ffffff", i ? 0.42 : 0.6) });
  });

  // Sun, sunlight and sky light
  const sunBall = add(new THREE.SphereGeometry(0.62, 32, 20), new THREE.MeshBasicMaterial({ color: "#ffd98a", toneMapped: false }), 0, 0, 0);
  sunBall.castShadow = false;
  const sunGlow = light("#ff9d2e", 4.2);
  const sunlight = new THREE.DirectionalLight("#fff0d0", 0);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(2048, 2048);
  Object.assign(sunlight.shadow.camera, { left: -11, right: 11, top: 9, bottom: -9, near: 1, far: 50 });
  sunlight.shadow.normalBias = 0.04;
  world.add(sunlight);
  const skylight = new THREE.HemisphereLight("#9fc4ff", "#3a3444", 1);
  world.add(skylight);

  const cloud = new THREE.Group();
  const cloudPaint = paint("#eef2f8", { roughness: 1 });
  for (const [x, y, size] of [[-0.9, 0, 0.5], [-0.2, 0.25, 0.72], [0.65, 0.05, 0.58], [1.2, -0.08, 0.38]]) {
    add(new THREE.SphereGeometry(size, 24, 16), cloudPaint, x, y, 0, cloud).castShadow = false;
  }
  world.add(cloud);

  // Words that stay attached to places in the 3D world
  const labels = [
    [find("panel-label"), new THREE.Vector3(-5.6, 3.45, -1.6)],
    [find("line-label"), new THREE.Vector3(-0.6, 3.1, -0.95)],
    [find("grid-label"), new THREE.Vector3(grid.x, 2.5, grid.z)]
  ];

  let width, height, distance;
  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    distance = Math.max(23, 35 / camera.aspect);
    camera.updateProjectionMatrix();
  }

  const spot = new THREE.Vector3();
  function draw(hour, time, look) {
    const solar = solarAt(hour);
    const extra = solar - demandAt(hour);
    const day = Math.max(0, Math.sin(Math.PI * (hour - 5.5) / 15));
    const across = (hour - 13) / 7.5;

    sunBall.position.set(across * 8.4, 0.2 + 4.9 * Math.cos(across * Math.PI / 2), -5.5);
    sunBall.visible = sunGlow.visible = day > 0.02;
    sunGlow.position.copy(sunBall.position);
    sunlight.position.set(across * 13, 4 + 12 * day, 9);
    sunlight.intensity = 3.6 * Math.sqrt(day);
    sunlight.color.set("#ff9a4d").lerp(new THREE.Color("#fff3dc"), Math.min(1, day * 1.4));
    skylight.intensity = 0.75 + 1.1 * day;
    windowPaint.emissiveIntensity = 1.7 * Math.max(0, 1 - day * 2.2);
    cloud.position.set(-4.6 + Math.sin(time * 0.12) * 1.2, 4.7, -4);

    const color = extra > 0 ? "#ffb52e" : "#57c8ff";
    for (const spark of sparks) {
      const place = (((spark.start + spark.travel) % 1) + 1) % 1;
      spark.curve.getPointAt(place, spark.sprite.position);
      spark.sprite.material.color.set(color);
    }

    const pulse = 0.5 + 0.5 * Math.sin(time * 5);
    beacon.material.color.set(extra > 0 ? "#ff4a3a" : "#58e0b0");
    beacon.scale.setScalar(extra > 0 ? 1.1 + 0.5 * pulse : 1);
    alarm.intensity = extra > 0 ? 14 + 26 * pulse : 0;

    const turn = Math.sin(time * 0.15) * 0.1 + look.x * 0.16;
    camera.position.set(Math.sin(turn) * distance, distance * (0.44 + look.y * 0.05), Math.cos(turn) * distance);
    camera.lookAt(0, 1.7, 0);
    renderer.render(world, camera);

    for (const [label, place] of labels) {
      spot.copy(place).project(camera);
      const edge = label.offsetWidth / 2 + 8;
      const x = Math.min(Math.max((spot.x + 1) / 2 * width, edge), width - edge);
      label.style.transform = `translate(-50%, -100%) translate(${x}px, ${(1 - spot.y) / 2 * height}px)`;
    }
  }

  // Positive extra power moves towards the grid, negative moves towards the homes
  function movePower(hour, step) {
    const extra = solarAt(hour) - demandAt(hour);
    const push = Math.sign(extra) * (0.5 + Math.abs(extra) / 45);
    for (const spark of sparks) spark.travel = (spark.travel ?? 0) + push * spark.speed * step;
  }

  resize();
  return { draw, movePower, resize };
}

// ---------- Playing the day ----------

let world = null;
try {
  world = buildWorld();
} catch (error) {
  // No 3D on this device: the example day below still works
  console.warn("3D is not available", error);
  document.querySelector(".place").hidden = true;
}

let hour = Number(slider.value);
let playing = !calm;
let time = 0;
let last;
let onScreen = true;
const look = { x: 0, y: 0, toX: 0, toY: 0 };

function frame(now) {
  const step = Math.min((now - (last ?? now)) / 1000, 0.05);
  last = now;
  if (!calm) time += step;
  if (playing) {
    hour += step * 0.75;
    if (hour > 23) hour = 5;
    slider.value = hour;
  }
  look.x += (look.toX - look.x) * 0.05;
  look.y += (look.toY - look.y) * 0.05;
  showDay(hour);
  world?.movePower(hour, calm ? 0 : step);
  world?.draw(hour, time, look);
  if (onScreen && !calm) requestAnimationFrame(frame);
}

function setPlaying(on) {
  playing = on;
  playButton.textContent = on ? "Pause" : "Play";
}

slider.addEventListener("input", () => {
  hour = Number(slider.value);
  setPlaying(false);
  if (calm) requestAnimationFrame(frame);
});
playButton.addEventListener("click", () => setPlaying(!playing));
playButton.hidden = calm;

addEventListener("resize", () => {
  world?.resize();
  if (calm) requestAnimationFrame(frame);
});
if (!calm) {
  addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return;
    look.toX = event.clientX / innerWidth * 2 - 1;
    look.toY = event.clientY / innerHeight * 2 - 1;
  });
}

// Rest when the landing area is off the screen
const watcher = new IntersectionObserver(([entry]) => {
  const wasOnScreen = onScreen;
  onScreen = entry.isIntersecting;
  last = undefined;
  if (onScreen && !wasOnScreen && !calm) requestAnimationFrame(frame);
});
watcher.observe(document.querySelector(".hero"));

requestAnimationFrame(frame);
