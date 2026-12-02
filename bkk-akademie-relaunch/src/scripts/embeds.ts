/** Zwei-Klick-Lösung für externe Videos: Laden erst nach Klick oder Einwilligung „Externe Medien“. */
import { getConsent } from './consent';
function load(box: HTMLElement) {
  const src = box.dataset['embed']!;
  const f = document.createElement('iframe');
  f.src = src; f.title = 'Video'; f.loading = 'lazy'; f.allow = 'fullscreen; picture-in-picture'; f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.style.cssText = 'width:100%;aspect-ratio:16/9;border:0;display:block';
  box.replaceChildren(f);
  window.bkkTrack?.('video_start', { video_provider: box.dataset['provider'] });
}
const boxes = [...document.querySelectorAll<HTMLElement>('[data-embed]')];
boxes.forEach((b) => b.querySelector('[data-load-embed]')?.addEventListener('click', () => load(b)));
const auto = () => { if (getConsent()?.media) boxes.forEach((b) => b.isConnected && b.querySelector('[data-load-embed]') && load(b)); };
document.addEventListener('consentchange', auto); auto();
