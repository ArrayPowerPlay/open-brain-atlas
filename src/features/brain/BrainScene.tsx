/**
 * Placeholder 3D scene: a few lit shapes that prove WebGL works in the browser, in tests and in CI.
 * It will be replaced by the real brain model.
 */
import { Canvas } from '@react-three/fiber';
import { readToken } from '../../styles/tokens.ts';

/** Renders a static, softly lit group of shapes. Fills its parent, which must have a size. */
export default function BrainScene() {
  return (
    <Canvas camera={{ position: [0, 1.2, 6], fov: 40 }}>
      <hemisphereLight args={['#ffffff', '#8b93b8', 1.6]} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} />
      <mesh position={[-1.1, 0, 0]}>
        <sphereGeometry args={[0.8, 48, 32]} />
        <meshStandardMaterial color={readToken('--region-13')} roughness={0.6} />
      </mesh>
      <mesh position={[0.3, 0.1, -0.6]} rotation={[0.5, 0.4, 0]}>
        <torusKnotGeometry args={[0.5, 0.18, 128, 24]} />
        <meshStandardMaterial color={readToken('--region-5')} roughness={0.5} />
      </mesh>
      <mesh position={[1.4, -0.1, 0.4]} rotation={[0.4, 0.7, 0]}>
        <boxGeometry args={[0.9, 0.9, 0.9]} />
        <meshStandardMaterial color={readToken('--region-9')} roughness={0.6} />
      </mesh>
    </Canvas>
  );
}
