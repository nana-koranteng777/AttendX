let activeRequests = 0;
const listeners = new Set();
let loadingStartedAt = 0;
let hideTimer;

function notify() {
  listeners.forEach((listener) => listener(activeRequests > 0));
}

export function startLoading() {
  window.clearTimeout(hideTimer);
  if (activeRequests === 0) loadingStartedAt = Date.now();
  activeRequests += 1;
  notify();
}

export function finishLoading() {
  activeRequests = Math.max(0, activeRequests - 1);
  if (activeRequests > 0) return;

  const remainingDisplayTime = Math.max(0, 700 - (Date.now() - loadingStartedAt));
  hideTimer = window.setTimeout(notify, remainingDisplayTime);
}

export function subscribeToLoading(listener) {
  listeners.add(listener);
  listener(activeRequests > 0);
  return () => listeners.delete(listener);
}
