import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { setupViewerControls } from './controls.js';

export function initViewer() {
  const container = document.getElementById('viewer');
  const wrapper = document.getElementById('viewer-wrapper');
  const loaderOverlay = document.getElementById('viewer-loader');
  const loaderText = document.getElementById('loader-text');
  const errorOverlay = document.getElementById('viewer-error');
  const errorMessage = document.getElementById('error-message');
  const statusDot = document.getElementById('model-status-dot');
  const statusText = document.getElementById('model-status-text');

  if (!container) return;

  let loadedPivot = null;
  let scaledSizeCache = null;

  const getDimensions = () => ({
    width: Math.max(container.clientWidth, 280),
    height: Math.max(container.clientHeight, 320),
  });

  const { width, height } = getDimensions();

  // 1. Scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x14181f);

  const gridHelper = new THREE.GridHelper(10, 20, 0x334155, 0x1e293b);
  scene.add(gridHelper);

  // 2. Camera
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.01, 1000);
  camera.position.set(4, 3, 5);

  // 3. Renderer
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  container.appendChild(renderer.domElement);

  // 4. Lighting
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.4);
  hemiLight.position.set(0, 10, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(-6, 10, -8);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdbeafe, 1.2);
  fillLight.position.set(6, 4, 5);
  scene.add(fillLight);

  // Compute front-facing, zoomed-in camera pose (Control panel & chuck side)
  function computeCameraPose(scaledSize) {
    const aspect = Math.max(container.clientWidth / Math.max(container.clientHeight, 1), 0.45);
    const vFov = camera.fov * (Math.PI / 180);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);

    const maxHorizontal = Math.max(scaledSize.x, scaledSize.z);
    const distVertical = (scaledSize.y * 0.55) / Math.tan(vFov / 2);
    const distHorizontal = (maxHorizontal * 0.58) / Math.tan(hFov / 2);
    const cameraDistance = Math.max(distVertical, distHorizontal) * 0.78;

    const focusTarget = new THREE.Vector3(0, scaledSize.y * 0.48, 0);
    const initialPos = new THREE.Vector3(
      -cameraDistance * 0.55,
      scaledSize.y * 0.52 + cameraDistance * 0.25,
      -cameraDistance * 0.95
    );

    return { initialPos, focusTarget };
  }

  // 5. Responsive Resize Handling
  const handleResize = () => {
    const newWidth = container.clientWidth;
    const newHeight = container.clientHeight;
    if (newWidth === 0 || newHeight === 0) return;

    camera.aspect = newWidth / newHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(newWidth, newHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    if (scaledSizeCache) {
      const { initialPos, focusTarget } = computeCameraPose(scaledSizeCache);
      viewerControls.setInitialView(initialPos, focusTarget, 0.5, 30);
    }
  };

  // 6. OrbitControls, Reset & Fullscreen
  const viewerControls = setupViewerControls(camera, renderer, wrapper, handleResize);

  // 7. Auto-Center & Frame Model (Mesh-Only Bounding Box)
  function frameModel(model) {
    model.updateMatrixWorld(true);

    const box = new THREE.Box3();
    model.traverse((child) => {
      if (child.isMesh && child.geometry) {
        child.frustumCulled = false;
        if (child.material) {
          child.material.side = THREE.DoubleSide;
          child.material.needsUpdate = true;
        }
        child.geometry.computeBoundingBox();
        const meshBox = child.geometry.boundingBox.clone();
        meshBox.applyMatrix4(child.matrixWorld);
        box.union(meshBox);
      }
    });

    if (box.isEmpty()) {
      console.warn('No visible mesh geometry found in cnc_machine.glb.');
      return;
    }

    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);

    loadedPivot = new THREE.Group();
    scene.add(loadedPivot);
    loadedPivot.add(model);

    const scaleFactor = maxDim > 0 ? 5.0 / maxDim : 1;
    loadedPivot.scale.setScalar(scaleFactor);
    loadedPivot.updateMatrixWorld(true);

    const scaledBox = new THREE.Box3();
    loadedPivot.traverse((child) => {
      if (child.isMesh && child.geometry) {
        const meshBox = child.geometry.boundingBox.clone();
        meshBox.applyMatrix4(child.matrixWorld);
        scaledBox.union(meshBox);
      }
    });

    const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
    scaledSizeCache = scaledBox.getSize(new THREE.Vector3());

    loadedPivot.position.set(
      -scaledCenter.x,
      -scaledBox.min.y,
      -scaledCenter.z
    );

    const { initialPos, focusTarget } = computeCameraPose(scaledSizeCache);

    camera.near = 0.01;
    camera.far = 1000;
    camera.updateProjectionMatrix();

    viewerControls.setInitialView(initialPos, focusTarget, 0.5, 30);
  }

  // 8. Load cnc_machine.glb
  const loader = new GLTFLoader();
  const modelPath = './assets/model/cnc_machine.glb';

  loader.load(
    modelPath,
    (gltf) => {
      frameModel(gltf.scene);

      if (loaderOverlay) loaderOverlay.classList.add('hidden');
      if (statusDot) statusDot.classList.add('ready');
      if (statusText) statusText.textContent = 'Model Loaded: cnc_machine.glb';
    },
    (progress) => {
      if (progress.total > 0 && loaderText) {
        const percent = Math.round((progress.loaded / progress.total) * 100);
        loaderText.textContent = `Loading cnc_machine.glb (${percent}%)`;
      }
    },
    (error) => {
      console.error('Failed to load cnc_machine.glb:', error);
      if (loaderOverlay) loaderOverlay.classList.add('hidden');
      if (errorOverlay) errorOverlay.classList.remove('hidden');
      if (statusDot) statusDot.classList.add('error');
      if (statusText) statusText.textContent = 'Model Load Error';
      if (errorMessage) {
        errorMessage.innerHTML =
          'Could not load <code>assets/model/cnc_machine.glb</code>. Verify the file path and ensure you opened <code>index.html</code> via VS Code Live Server.';
      }
    }
  );

  window.addEventListener('resize', handleResize);
  window.addEventListener('orientationchange', () => {
    setTimeout(handleResize, 120);
  });

  // 9. Render Loop
  function animate() {
    requestAnimationFrame(animate);
    viewerControls.controls.update();
    renderer.render(scene, camera);
  }

  animate();
}