import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { hrefFor } from '../lib/routes';
import { Arrow } from './Arrow';

export function PortfolioOpening({ base }: { base: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [available, setAvailable] = useState(false);

  const close = useCallback(() => {
    window.clearTimeout(timer.current);
    dialog.current?.close();
    const video = film.current;
    if (video?.hasAttribute('src')) {
      video.pause();
      video.removeAttribute('src');
      video.removeAttribute('poster');
      video.load();
    }
  }, []);

  const watchPlayback = useCallback(() => {
    const stage = dialog.current;
    if (!stage?.open || stage.hasAttribute('data-ending')) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(close, 6500);
  }, [close]);

  const play = useCallback(() => {
    const stage = dialog.current;
    const video = film.current;
    if (!stage || !video || stage.open) return;
    delete stage.dataset.ending;
    stage.showModal();
    const frame = window.matchMedia('(orientation: portrait)').matches ? '-portrait' : '';
    const source = hrefFor(`/media/portfolio-opening${frame}`, base);
    video.poster = source + '.webp';
    video.src = source + '.mp4';
    video.muted = true;
    // A stalled download must not block entry. Playing frames renew this timeout.
    watchPlayback();
    video.play().catch(error => {
      if (error.name !== 'AbortError') close();
    });
  }, [base, close, watchPlayback]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const supported = typeof dialog.current?.showModal === 'function' && !!film.current?.canPlayType('video/mp4');
    setAvailable(supported);
    if (supported && root.hasAttribute('data-opening-pending') && !location.hash) play();
    delete root.dataset.openingPending;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => { if (motion.matches) close(); };
    motion.addEventListener('change', onMotionChange);
    window.addEventListener('hashchange', close);
    window.addEventListener('pagehide', close);
    return () => {
      motion.removeEventListener('change', onMotionChange);
      window.removeEventListener('hashchange', close);
      window.removeEventListener('pagehide', close);
      close();
    };
  }, [close, play]);

  function finish() {
    if (!dialog.current?.open) return;
    dialog.current.dataset.ending = '';
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(close, 260);
  }

  return (
    <>
      {available && <button className="opening-replay" type="button" onClick={play}>오프닝 다시 보기</button>}
      <dialog className="portfolio-opening" ref={dialog} aria-label="포트폴리오 오프닝"
        onCancel={event => { event.preventDefault(); close(); }}>
        <video ref={film} preload="none" muted playsInline disablePictureInPicture aria-hidden="true"
          onTimeUpdate={watchPlayback} onEnded={finish} onError={close} />
        <button type="button" className="opening-skip" onClick={close}>건너뛰기 <Arrow /></button>
      </dialog>
    </>
  );
}
