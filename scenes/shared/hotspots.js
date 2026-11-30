import { Vector3 } from 'three';

const offsets = [[0, 0], [0, -42], [42, 0], [-42, 0], [0, 42], [0, -84], [0, 84]];

// An in-world sign doubles as a native touch, pointer and keyboard target.
export function addHotspots(harness, dialog, entries) {
  const layer = document.createElement('div');
  layer.className = 'pd-hotspots';
  layer.setAttribute('role', 'group');
  layer.setAttribute('aria-label', '场景互动点');
  document.body.append(layer);

  const points = entries.map(({ name, position, open, talk }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'pd-hotspot';
    const label = document.createElement('span');
    label.textContent = (talk ? '对话 · ' : '查看 · ') + name;
    button.append(label);
    button.setAttribute('aria-label', label.textContent);
    button.addEventListener('click', () => { if (!dialog.isOpen()) open(); });
    layer.append(button);
    return { button, position };
  });

  const v = new Vector3();
  const update = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const blocked = dialog.isOpen();
    const placed = [];
    for (const { button, position } of points) {
      v.set(...position).project(harness.camera);
      const x = (v.x + 1) * width / 2;
      const y = (1 - v.y) * height / 2;
      button.hidden = v.z < -1 || v.z >= 1 ||
        x < 12 || x > width - 12 || y < 12 || y > height - 12;
      if (!button.hidden) {
        // Signs at neighbouring objects must leave each other's touch targets clear.
        const offset = offsets.find(([dx, dy]) => {
          const px = x + dx;
          const py = y + dy;
          return px >= 12 && px <= width - 12 && py >= 12 && py <= height - 12 &&
            placed.every(([ox, oy]) => Math.abs(px - ox) >= 40 || Math.abs(py - oy) >= 40);
        }) || offsets[0];
        const px = x + offset[0];
        const py = y + offset[1];
        placed.push([px, py]);
        button.style.translate = px.toFixed(1) + 'px ' + py.toFixed(1) + 'px';
        button.classList.toggle('right', px > width / 2);
      }
      // Keep the activation button focused through the dialogue, but skip the
      // other signs while tabbing to the dialogue controls.
      button.tabIndex = blocked ? -1 : 0;
    }
    requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}
