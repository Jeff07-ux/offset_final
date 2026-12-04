// Film Production: the vertical and horizontal films play silently on a loop, with no controls.
// Each pauses while off screen to save battery, and stays on its poster with reduced motion.
(() => {
  const videos = document.querySelectorAll('[data-film] video');
  if (!videos.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const play = (v) => v.play().catch(() => {});

  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? play(e.target) : e.target.pause()));
    })
    : null;

  videos.forEach((video) => {
    video.muted = true; // some browsers only autoplay when muted is set as a property too
    if (reduced) {
      video.removeAttribute('autoplay');
      video.pause();
    } else if (io) {
      io.observe(video);
    } else {
      play(video);
    }
  });
})();
