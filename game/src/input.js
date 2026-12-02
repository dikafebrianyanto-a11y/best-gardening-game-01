// Senja Kebun — input: mouse and keyboard.
// One job: turn clicks and keys into "use the selected tool on this plot"
// and expose the hovered plot for the renderer. No game rules live here.

import { TOOL_KEYS } from './config.js';

export function createInput(canvas, hooks) {
  const input = { hover: null, mouse: { x: 0, y: 0 }, down: false };

  function plotFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    return { x, y, plot: hooks.plotAt(x, y) };
  }

  canvas.addEventListener('mousemove', (event) => {
    const hit = plotFromEvent(event);
    input.mouse = { x: hit.x, y: hit.y };
    input.hover = hit.plot;
  });

  canvas.addEventListener('mouseleave', () => {
    input.hover = null;
  });

  canvas.addEventListener('click', (event) => {
    const hit = plotFromEvent(event);
    if (hit.plot !== null && hit.plot !== undefined) hooks.useTool(hit.plot);
  });

  window.addEventListener('keydown', (event) => {
    if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) return;
    const tool = TOOL_KEYS[event.key];
    if (tool) {
      hooks.selectTool(tool);
      event.preventDefault();
      return;
    }
    if (event.key === ' ' || event.key === 'Enter') {
      hooks.endDay();
      event.preventDefault();
      return;
    }
    if (event.key === 'm' || event.key === 'M') hooks.toggleMute();
  });

  return input;
}
