import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function setupViewerControls(camera, renderer, wrapperElement, onResizeCallback) {
  const controls = new OrbitControls(camera, renderer.domElement);

  controls.enableDamping = true;
  controls.dampingFactor = 0.07;

  controls.enableRotate = true;
  controls.enableZoom = true;
  controls.enablePan = true;
  controls.screenSpacePanning = true;

  // Explicit mobile touch gestures: 1-finger orbit, 2-finger pinch zoom + pan
  controls.touches = {
    ONE: THREE.TOUCH.ROTATE,
    TWO: THREE.TOUCH.DOLLY_PAN,
  };

  controls.rotateSpeed = 0.85;
  controls.zoomSpeed = 1.0;
  controls.panSpeed = 0.85;

  controls.minDistance = 0.5;
  controls.maxDistance = 30;

  let initialCameraPos = camera.position.clone();
  let initialTarget = controls.target.clone();

  function setInitialView(position, target, minDist, maxDist) {
    initialCameraPos.copy(position);
    initialTarget.copy(target);

    if (typeof minDist === 'number') controls.minDistance = minDist;
    if (typeof maxDist === 'number') controls.maxDistance = maxDist;

    resetView();
  }

  function resetView() {
    camera.position.copy(initialCameraPos);
    controls.target.copy(initialTarget);
    camera.updateProjectionMatrix();
    controls.update();
  }

  const resetBtn = document.getElementById('btn-reset-camera');
  if (resetBtn) {
    resetBtn.addEventListener('click', resetView);
  }

  // Fullscreen with iOS Safari CSS-theater fallback
  const fullscreenBtn = document.getElementById('btn-fullscreen');
  if (fullscreenBtn && wrapperElement) {
    const syncFullscreenState = (active) => {
      fullscreenBtn.textContent = active ? 'Exit Fullscreen' : 'Fullscreen';
      document.body.style.overflow = active ? 'hidden' : '';
      if (typeof onResizeCallback === 'function') {
        requestAnimationFrame(() => setTimeout(onResizeCallback, 60));
      }
    };

    fullscreenBtn.addEventListener('click', async () => {
      const isNativeFs = document.fullscreenElement === wrapperElement;
      const isPseudoFs = wrapperElement.classList.contains('is-pseudo-fullscreen');

      if (!isNativeFs && !isPseudoFs) {
        if (wrapperElement.requestFullscreen) {
          try {
            await wrapperElement.requestFullscreen();
            return;
          } catch (_) {
            // Fallback below for iOS Safari / restricted webviews
          }
        }
        wrapperElement.classList.add('is-pseudo-fullscreen');
        syncFullscreenState(true);
      } else {
        if (isNativeFs && document.exitFullscreen) {
          try {
            await document.exitFullscreen();
            return;
          } catch (_) {
            // Fallback below
          }
        }
        wrapperElement.classList.remove('is-pseudo-fullscreen');
        syncFullscreenState(false);
      }
    });

    document.addEventListener('fullscreenchange', () => {
      const isNativeFs = document.fullscreenElement === wrapperElement;
      if (!isNativeFs) {
        wrapperElement.classList.remove('is-pseudo-fullscreen');
      }
      syncFullscreenState(isNativeFs);
    });
  }

  return {
    controls,
    setInitialView,
    resetView,
  };
}