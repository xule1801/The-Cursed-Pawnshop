import * as THREE from 'three';

const root = document.getElementById('app')!;

function hasWebGL2(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

if (!hasWebGL2()) {
  root.textContent =
    'Trình duyệt chưa bật WebGL2. Hãy cập nhật trình duyệt hoặc bật tăng tốc phần cứng.';
} else {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  root.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 50);
  camera.position.set(2, 2, 3);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x222222, 2));
  scene.add(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial({ color: 0xc0341d })));
  renderer.render(scene, camera);
}
