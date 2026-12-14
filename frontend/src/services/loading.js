let activeRequests = 0;
const listeners = new Set();

function notify() {
  listeners.forEach((listener) => listener(activeRequests > 0));
}

export function startLoading() {
  activeRequests += 1;
  notify();
}

export function finishLoading() {
  activeRequests = Math.max(0, activeRequests - 1);
  notify();
}

export function subscribeToLoading(listener) {
  listeners.add(listener);
  listener(activeRequests > 0);
  return () => listeners.delete(listener);
}
