import { useEffect } from 'react';

const MIN_DISPLAY_MS = 800;   // avoids a jarring flash on fast connections
const MAX_WAIT_MS = 10000;    // safety net so users are never stuck on the loader

export function useHidePreloader() {
  useEffect(() => {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;

    let done = false;

    const finish = () => {
      if (done) return;
      done = true;

      // performance.now() counts from the start of page navigation, so on a slow
      // connection this wait is already 0 and the loader hides immediately.
      const wait = Math.max(0, MIN_DISPLAY_MS - performance.now());

      setTimeout(() => {
        preloader.classList.add('hidden');
        document.body.classList.remove('is-loading');
        setTimeout(() => preloader.remove(), 700);   // remove after the fade-out
      }, wait);
    };

    const pageLoaded = new Promise((resolve) => {
      if (document.readyState === 'complete') resolve();
      else window.addEventListener('load', resolve, { once: true });
    });

    const fontsReady = document.fonts?.ready ?? Promise.resolve();

    Promise.all([pageLoaded, fontsReady]).then(finish);

    const timeout = setTimeout(finish, MAX_WAIT_MS);
    return () => clearTimeout(timeout);
  }, []);
}