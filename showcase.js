import { toCreasedNormals } from './BufferGeometryUtils.js';
import * as THREE from 'three';
import { SVGLoader } from './SVGLoader.js';

// The smooth bands reflected in the enamel are studio lights in view space.
// Using an analytic environment keeps the reflections local, without an HDR file.
const enamel = new THREE.ShaderMaterial({
  vertexShader: `
    varying vec3 n;
    varying vec3 p;
    varying vec3 local;
    void main() {
      n = normalMatrix * normal;
      local = position;
      vec4 view = modelViewMatrix * vec4(position, 1.0);
      p = view.xyz;
      gl_Position = projectionMatrix * view;
    }`,
  fragmentShader: `
    varying vec3 n;
    varying vec3 p;
    varying vec3 local;
    float strip(float x, float w, float falloff) {
      return 1.0 - smoothstep(w, w + falloff, abs(x));
    }
    void main() {
      vec3 normal = normalize(n);
      vec3 eye = normalize(-p);
      vec3 r = reflect(-eye, normal);
      float rim = pow(1.0 - max(dot(normal, eye), 0.0), 3.0);
      float h = 0.5 + 0.5 * normal.y + local.y * 0.20;
      float key = dot(normal, normalize(vec3(-0.55, 0.62, 0.72)));
      float light = clamp(h * 0.64 + key * 0.54 + local.x * 0.18, 0.0, 1.0);
      vec3 color = mix(vec3(0.002,0.015,0.16), vec3(0.0,0.30,1.0), light);
      color += vec3(0.008,0.052,0.13) * max(normal.z,0.0);
      float sweep = dot(r,vec3(.8,-.65,0.0)) + p.x * 0.17 - p.y * 0.17;
      color += vec3(.21,.31,.36) * strip(sweep + 1.26,.025,.24);
      color += vec3(.025,.07,.09) * strip(sweep + .48,.06,.32);
      color += vec3(.08,.17,.22) * strip(sweep + 1.22,.09,.51);
      color += vec3(.58,.74,.92) * strip(r.y - .69 + r.x * .17,.02,.115);
      color += vec3(.30,.44,.8) * strip(r.x + .94,.012,.045);
      color += vec3(.32,.36,.66) * strip(r.x - .86,.02,.077);
      color += vec3(.08,.13,.32) * strip(r.y + .78,.02,.2);
      color += vec3(.5,.64,.95) * rim;
      gl_FragColor = vec4(color,1.);
    }`
});

async function sculpture(id) {
  const data = await new SVGLoader().loadAsync('/assets/' + id + '-mark.svg');
  const group = new THREE.Group();
  const depth = id === 'biomonke' ? 34 : id === 'gaia' ? 23 : 7.2;
  const bevel = id === 'jappy' ? 0.42 : 0.7;
  // Dense bevels and curve subdivisions multiply the cost of smoothing
  // every triangle without improving the silhouette at the displayed size.
  const compact = matchMedia("(max-width: 780px)").matches;
  for (const path of data.paths) {
    for (const shape of SVGLoader.createShapes(path)) {
      const body = new THREE.ExtrudeGeometry(shape, {
        depth, curveSegments: compact ? 8 : 14, bevelSize: bevel, bevelThickness: bevel, bevelSegments: compact ? 3 : 5
      });
      // Smooth the bevels without letting the side normals spill onto the flat faces.
      const ends = body.groups[0].count * 3;
      const capNormals = body.attributes.normal.array.slice(0, ends);
      const smooth = toCreasedNormals(body, 0.65);
      smooth.attributes.normal.array.set(capNormals);
      group.add(new THREE.Mesh(smooth, enamel));
    }
  }
  const bounds = new THREE.Box3().setFromObject(group);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = 2 / Math.max(size.x, size.y);
  for (const piece of group.children) {
    piece.geometry.translate(-center.x, -center.y, -center.z);
    // SVG's Y axis runs down the page. Reflect Z too to keep triangle winding.
    piece.geometry.scale(scale, -scale, -scale);
  }
  return group;
}

// One canvas for the whole reel. The caller owns playback and visibility.
export function createStage(canvas, onReady) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(31, 1, 0.1, 25);
  camera.position.z = 4.95;
  const models = new Map();
  let disposed = false, selected, model, frame, last = 0, time = 0;
  let running = false, previous, started = 0, direction = 1;
  const pointer = new THREE.Vector2();
  const tilt = new THREE.Vector2();
  const draw = () => {
    if (!model || disposed) return;
    const angle = time * 0.001;
    tilt.lerp(pointer, .08);
    const progress = THREE.MathUtils.smootherstep(time - started, 0, 780);
    const offset = previous ? (1 - progress) * direction : 0;
    if (previous) {
      previous.position.x = -progress * direction * 3.35;
      previous.rotation.y = -.33 - progress * direction * 1.65;
      if (progress === 1) {
        scene.remove(previous);
        previous = null;
      }
    }
    model.position.x = offset * 3.35;
    model.position.y = .025 + Math.sin(angle * 1.42) * .058;
    const scroll = THREE.MathUtils.clamp(-canvas.getBoundingClientRect().top / canvas.clientHeight, 0, 1);
    model.rotation.set(
      -.17 + .12 * Math.sin(angle * 1.24) + tilt.y * .19,
      -.385 + .21 * Math.sin(angle * .94 - 1.65) + tilt.x * .19 + offset * 1.65,
      .105 + .075 * Math.cos(angle * 1.18) + scroll * .52, 'YXZ'
    );
    renderer.render(scene, camera);
  };
  const tick = now => {
    time += Math.min(50, now - last);
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  };
  function resize() {
    const {clientWidth: w, clientHeight: h} = canvas;
    if (!w || !h) return;
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(THREE.MathUtils.clamp(window.devicePixelRatio, 1, 2));
    renderer.setSize(w, h, false);
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  function release(group) {
    for (const part of group.children) part.geometry.dispose();
  }
  return {
    async show(id, step = 1) {
      selected = id;
      if (!models.has(id)) models.set(id, sculpture(id));
      const loaded = await models.get(id);
      if (disposed || selected !== id) return;
      if (model === loaded) return;
      if (previous) scene.remove(previous);
      previous = running && model ? model : null;
      if (model && !previous) scene.remove(model);
      started = time;
      direction = step;
      model = loaded;
      scene.add(model);
      draw();
      onReady(id);
    },
    play(active) {
      if (active === running) return;
      running = active;
      if (running) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
        // A paused transition must leave a complete, selectable mark.
        if (previous) {
          scene.remove(previous);
          previous = null;
          draw();
        }
      }
    },
    point(x, y) { pointer.set(x, y); },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      models.forEach(promise => promise.then(release, () => {}));
      enamel.dispose();
      renderer.dispose();
    }
  };
}
