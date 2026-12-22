/**
 * Application shell. For now it is a placeholder page with a title and one lazily loaded 3D scene.
 */
import { lazy, Suspense } from 'react';

/** Loaded on demand so that Three.js never delays the first paint of the page. */
const BrainScene = lazy(() => import('../features/brain/BrainScene.tsx'));

/** Renders the page title immediately and shows a loading message until the 3D scene is ready. */
export function App() {
  return (
    <main className="app">
      <h1>Open Brain Atlas</h1>
      <div className="stage">
        <Suspense fallback={<p role="status">Loading 3D scene…</p>}>
          <BrainScene />
        </Suspense>
      </div>
    </main>
  );
}
