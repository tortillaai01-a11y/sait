const transitionMs = 230;
const wheelGapMs = 125;
const swipeThreshold = 28;

export function bindChapterNavigation(getStops, reducedMotion, onSelection, signal) {
  let animation = 0;
  let destination = null;
  let lastWheel = -Infinity;
  let wheelDirection = 0;
  let wheelConsumed = false;
  let touchStart;

  function nearest(stops) {
    return stops.reduce((best, stop, index) => (
      Math.abs(stop - scrollY) < Math.abs(stops[best] - scrollY) ? index : best
    ), 0);
  }

  function finish() {
    animation = 0;
    destination = null;
    onSelection(null);
  }

  function goTo(index, animate) {
    cancelAnimationFrame(animation);
    destination = index;
    onSelection(index);
    const from = scrollY;
    const travel = getStops()[index] - from;
    if (!animate || reducedMotion.matches || Math.abs(travel) < 3) {
      scrollTo({ top: from + travel, behavior: 'instant' });
      finish();
      return;
    }

    const start = performance.now();
    function frame(time) {
      const progress = Math.min(1, (time - start) / transitionMs);
      scrollTo({ top: from + travel * (1 - (1 - progress) ** 3), behavior: 'instant' });
      if (progress < 1) animation = requestAnimationFrame(frame);
      else finish();
    }
    animation = requestAnimationFrame(frame);
  }

  function canStep(direction, stops) {
    const contacts = stops.at(-1);
    return destination !== null || scrollY < contacts - 16
      || (direction < 0 && scrollY <= contacts + 16);
  }

  function step(direction, stops) {
    const index = destination ?? nearest(stops);
    const next = Math.max(0, Math.min(stops.length - 1, index + direction));
    if (next !== index) goTo(next, true);
  }

  const onMenu = (target) => target instanceof Element && target.closest('#navigation, .menu-button');

  document.addEventListener('wheel', (event) => {
    if (event.ctrlKey || event.metaKey || onMenu(event.target) || !event.deltaY
      || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

    const now = performance.now();
    const sameGesture = now - lastWheel < wheelGapMs;
    const direction = Math.sign(event.deltaY);
    const smallReversal = event.deltaMode === 0 && Math.abs(event.deltaY) < 8;
    lastWheel = now;
    if (sameGesture && (direction === wheelDirection || smallReversal)) {
      if (wheelConsumed) event.preventDefault();
      return;
    }

    wheelDirection = direction;
    const stops = getStops();
    wheelConsumed = canStep(direction, stops);
    if (wheelConsumed) {
      event.preventDefault();
      step(direction, stops);
    }
  }, { passive: false, signal });

  document.addEventListener('touchstart', (event) => {
    touchStart = undefined;
    if (event.touches.length !== 1 || onMenu(event.target)) return;
    const stops = getStops();
    const touch = event.touches[0];
    touchStart = { x: touch.clientX, y: touch.clientY, up: canStep(-1, stops), down: canStep(1, stops) };
  }, { passive: true, signal });

  function swipeDirection(touch, threshold) {
    if (!touch || !touchStart) return 0;
    const dy = touch.clientY - touchStart.y;
    const dx = touch.clientX - touchStart.x;
    if (Math.abs(dy) < threshold || Math.abs(dy) < Math.abs(dx) * 1.15) return 0;
    if (dy < 0 && touchStart.down) return 1;
    if (dy > 0 && touchStart.up) return -1;
    return 0;
  }

  document.addEventListener('touchmove', (event) => {
    if (event.touches.length !== 1) {
      touchStart = undefined;
      return;
    }
    if (event.cancelable && swipeDirection(event.touches[0], 10)) event.preventDefault();
  }, { passive: false, signal });
  document.addEventListener('touchend', (event) => {
    const direction = swipeDirection(event.changedTouches[0], swipeThreshold);
    touchStart = undefined;
    if (direction) step(direction, getStops());
  }, { passive: true, signal });
  document.addEventListener('touchcancel', () => { touchStart = undefined; }, { passive: true, signal });

  document.addEventListener('keydown', (event) => {
    const target = event.target instanceof Element ? event.target : document.activeElement;
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || onMenu(target)
      || target?.closest('input, textarea, select, [contenteditable="true"]')
      || (event.key === ' ' && target?.closest('button, a'))) return;
    const direction = event.key === ' ' ? (event.shiftKey ? -1 : 1) :
      ({ ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 })[event.key];
    if (!direction) return;
    const stops = getStops();
    if (!canStep(direction, stops)) return;
    event.preventDefault();
    if (!event.repeat) step(direction, stops);
  }, { signal });

  signal.addEventListener('abort', () => cancelAnimationFrame(animation), { once: true });
  return goTo;
}
