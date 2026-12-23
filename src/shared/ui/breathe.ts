/** Lets the page draw and answer touches between two heavy steps, such as preparing a 3D model. */
export function breathe(): Promise<void> {
  return new Promise((resolve) => {
    // A frame does not come while the tab is hidden, so a timer stands in.
    const timer = window.setTimeout(resolve, 120);
    window.requestAnimationFrame(() => {
      window.clearTimeout(timer);
      window.setTimeout(resolve, 0);
    });
  });
}
