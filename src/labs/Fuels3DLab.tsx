import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export type FuelType = 'coal' | 'wood' | 'gas' | 'gasoline';

interface Fuels3DLabProps {
  fuelType: FuelType;
  oxygenLevel: number;
  crushed: boolean;
  isBurning: boolean;
}

export const Fuels3DLab: React.FC<Fuels3DLabProps> = ({ fuelType, oxygenLevel, crushed, isBurning }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef({ fuelType, oxygenLevel, crushed, isBurning });
  stateRef.current = { fuelType, oxygenLevel, crushed, isBurning };

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f172a');

    const camera = new THREE.PerspectiveCamera(45, el.clientWidth / el.clientHeight, 0.1, 100);
    camera.position.set(0, 3.8, 6.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 1.1, 0);

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(4, 8, 5);
    scene.add(dirLight);

    const fireLight = new THREE.PointLight(0xff6b00, 0, 10);
    fireLight.position.set(0, 1.6, 0);
    scene.add(fireLight);

    const table = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.4, 0.25, 32),
      new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7 })
    );
    table.position.y = -0.15;
    scene.add(table);

    const burner = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.25, 0.35, 32),
      new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.6, roughness: 0.3 })
    );
    burner.position.y = 0.18;
    scene.add(burner);

    const fuelGroup = new THREE.Group();
    fuelGroup.position.y = 0.45;
    scene.add(fuelGroup);

    const outerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 1.8, 20),
      new THREE.MeshBasicMaterial({ color: '#f97316', transparent: true, opacity: 0.85 })
    );
    outerFlame.position.y = 1.25;
    scene.add(outerFlame);

    const innerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.35, 1.1, 20),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.95 })
    );
    innerFlame.position.y = 0.95;
    scene.add(innerFlame);

    const smokes: THREE.Mesh[] = [];
    const smokeGeo = new THREE.SphereGeometry(0.16, 10, 10);
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(
        smokeGeo,
        new THREE.MeshBasicMaterial({ color: '#1e293b', transparent: true, opacity: 0.65 })
      );
      m.position.set((Math.random() - 0.5) * 0.6, 1.8 + i * 0.22, (Math.random() - 0.5) * 0.6);
      scene.add(m);
      smokes.push(m);
    }

    let lastKey = '';
    const rebuildFuel = (type: FuelType, isCrushed: boolean) => {
      while (fuelGroup.children.length) fuelGroup.remove(fuelGroup.children[0]);
      if (type === 'gas') {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.55, 0.08, 12, 24),
          new THREE.MeshStandardMaterial({ color: '#38bdf8', metalness: 0.7 })
        );
        ring.rotation.x = Math.PI / 2;
        fuelGroup.add(ring);
        return;
      }
      if (type === 'gasoline') {
        const dish = new THREE.Mesh(
          new THREE.CylinderGeometry(0.85, 0.75, 0.2, 24),
          new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.5 })
        );
        const liquid = new THREE.Mesh(
          new THREE.CylinderGeometry(0.8, 0.8, 0.12, 24),
          new THREE.MeshStandardMaterial({ color: '#facc15', transparent: true, opacity: 0.85 })
        );
        liquid.position.y = 0.06;
        fuelGroup.add(dish, liquid);
        return;
      }
      const color = type === 'coal' ? '#18181b' : '#92400e';
      const count = isCrushed ? 18 : 4;
      const size = isCrushed ? 0.22 : 0.45;
      for (let i = 0; i < count; i++) {
        const geo = type === 'coal'
          ? new THREE.DodecahedronGeometry(size, 0)
          : new THREE.CylinderGeometry(size * 0.45, size * 0.45, size * 2.2, 10);
        const piece = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
        const ang = (i / count) * Math.PI * 2;
        const r = isCrushed ? 0.2 + (i % 3) * 0.22 : 0.28;
        piece.position.set(Math.cos(ang) * r, (i % 2) * 0.14, Math.sin(ang) * r);
        piece.rotation.set(Math.random(), ang, Math.PI / 2.3);
        fuelGroup.add(piece);
      }
    };

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const { fuelType: ft, oxygenLevel: ox, crushed: cr, isBurning: burn } = stateRef.current;

      const key = `${ft}-${cr}`;
      if (key !== lastKey) {
        rebuildFuel(ft, cr);
        lastKey = key;
      }

      const efficiency = Math.min(1.4, (ox / 100) * (cr || ft === 'gas' || ft === 'gasoline' ? 1.25 : 0.85));
      const smoky = ox < 55 && ft !== 'gas';

      outerFlame.visible = burn;
      innerFlame.visible = burn;
      fireLight.intensity = burn ? 2.5 * efficiency : 0;

      if (burn) {
        const flicker = 1 + Math.sin(t * 18) * 0.08;
        const scaleH = (0.55 + efficiency * 0.75) * flicker;
        outerFlame.scale.set(0.8 + efficiency * 0.3, scaleH, 0.8 + efficiency * 0.3);
        innerFlame.scale.set(0.75 + efficiency * 0.35, scaleH * 0.9, 0.75 + efficiency * 0.35);
        (outerFlame.material as THREE.MeshBasicMaterial).color.set(
          ox >= 75 ? '#3b82f6' : ox >= 50 ? '#f97316' : '#dc2626'
        );
      }

      smokes.forEach((s) => {
        s.visible = burn && smoky;
        if (s.visible) {
          s.position.y += 0.025;
          if (s.position.y > 4.6) s.position.y = 1.8;
          s.scale.setScalar(0.7 + (s.position.y - 1.8) * 0.45);
          (s.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.75 - (s.position.y - 1.8) * 0.25);
        }
      });

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!el) return;
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="h-full w-full" />;
};