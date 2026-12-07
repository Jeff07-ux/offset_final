// Web design accordion (index.html, see assets/css/vision-acc.css).
// With a mouse, a layer opens when the pointer enters it and closes when the pointer leaves.
// On touch and keyboard the native <details> behaviour stays: tap or Enter opens and closes.
// The picture on the right always shows the last layer that was opened, so it never goes blank.
(() => {
  const root = document.querySelector('[data-vz-acc]');
  if (!root) return;
  const items = [...root.querySelectorAll('.vz-acc__list details')];
  const panels = [...root.querySelectorAll('.vz-acc__panel')];
  const fineHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  const show = (i) => panels.forEach((p, j) => p.classList.toggle('is-active', j === i));

  items.forEach((item, i) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      items.forEach((other) => { if (other !== item) other.open = false; }); // one open at a time
      show(i);
    });

    const isMouse = (e) => e.pointerType === 'mouse' && fineHover.matches;
    item.addEventListener('pointerenter', (e) => { if (isMouse(e)) item.open = true; });
    item.addEventListener('pointerleave', (e) => { if (isMouse(e)) item.open = false; });

    // A mouse click would close the layer the hover just opened, so hover alone controls it.
    // Keyboard activation (detail 0) and taps on touch screens still toggle.
    const summary = item.querySelector('summary');
    let lastPointer = '';
    summary.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType; });
    summary.addEventListener('click', (e) => {
      if (fineHover.matches && e.detail > 0 && lastPointer === 'mouse') e.preventDefault();
    });
  });
})();
