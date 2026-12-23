import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Boundary } from '../Boundary';
import type { WorldProps } from './World';

// The 3D code is most of the download, so the page appears first and the room arrives behind it.
const World = lazy(() => import('./World').then((m) => ({ default: m.World })));

const Dark = () => (
  <div className="env" aria-hidden="true">
    <div className="scrim" />
    <div className="vignette" />
  </div>
);

/** How many times to rebuild after the device takes the graphics memory back, before playing on without 3D. */
const TRIES = 3;

export function Room(props: Omit<WorldProps, 'onLost'>) {
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(0);

  // Let the words paint before the heavy work starts.
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 350);
    return () => window.clearTimeout(t);
  }, []);

  const onLost = useCallback(() => window.setTimeout(() => setLost((n) => n + 1), 400), []);

  if (!ready || lost > TRIES) return <Dark />;
  return (
    <Boundary fallback={<Dark />} key={lost}>
      <Suspense fallback={<Dark />}>
        <World {...props} onLost={onLost} />
      </Suspense>
    </Boundary>
  );
}
