/**
 * Stacking Animation
 *
 * - Text panels scroll through the left column (enter bottom, exit top)
 * - Image layers accumulate on the right and stay
 * - Scroll-track height is calculated dynamically so there's no dead space
 * - Fully reversible on scroll-back
 */

(function () {
  const track = document.querySelector('.scroll-track');
  const textPanels = document.querySelectorAll('.text-panel');
  const imageLayers = document.querySelectorAll('.image-layer');
  const imageColumn = document.querySelector('.image-column');
  const textColumn = document.querySelector('.text-column');
  const totalSteps = textPanels.length;

  // Calculate and set the scroll-track height dynamically.
  // Each step gets 1 viewport height of scroll distance, plus the viewport itself.
  function sizeTrack() {
    const vh = window.innerHeight;
    track.style.height = (totalSteps * vh + vh) + 'px';
  }

  sizeTrack();
  window.addEventListener('resize', sizeTrack);

  function onScroll() {
    const rect = track.getBoundingClientRect();
    const trackHeight = track.offsetHeight - window.innerHeight;

    // 0 → 1 progress through the scroll track
    const scrollProgress = Math.min(Math.max(-rect.top / trackHeight, 0), 1);

    textPanels.forEach((panel, i) => {
      // Each panel occupies a slice of the scroll range
      const segmentStart = i / totalSteps;
      const segmentEnd = (i + 1) / totalSteps;
      const panelProgress = (scrollProgress - segmentStart) / (segmentEnd - segmentStart);

      // Y position mapping
      const viewH = window.innerHeight;
      const restY = 0;
      const belowY = viewH;
      const aboveY = -viewH;

      let y;
      if (panelProgress <= 0) {
        y = belowY + (restY - belowY) * (panelProgress + 1);
      } else {
        y = restY + (aboveY - restY) * panelProgress;
      }

      // Opacity: fully visible when at rest, fade in/out at edges
      let opacity;
      if (panelProgress < -0.7) {
        opacity = 0;
      } else if (panelProgress < -0.3) {
        opacity = (panelProgress + 0.7) / 0.4;
      } else if (panelProgress < 0.7) {
        opacity = 1;
      } else if (panelProgress < 1) {
        opacity = 1 - (panelProgress - 0.7) / 0.3;
      } else {
        opacity = 0;
      }

      panel.style.transform = `translateY(${y}px)`;
      panel.style.opacity = Math.max(0, Math.min(1, opacity));
    });

    // Images: trigger earlier — image 0 shows immediately,
    // subsequent images appear 70% through the previous segment
    imageLayers.forEach((layer, i) => {
      let threshold;
      if (i === 0) {
        threshold = 0;
      } else {
        threshold = (i - 0.3) / totalSteps;
      }
      layer.classList.toggle('is-visible', scrollProgress >= threshold);
    });

    // Move entire image stack with the last text panel as it exits
    const lastSegmentStart = (totalSteps - 1) / totalSteps;
    const lastPanelProgress = (scrollProgress - lastSegmentStart) / (1 - lastSegmentStart);
    if (lastPanelProgress > 0) {
      const viewH = window.innerHeight;
      const imgY = -viewH * lastPanelProgress;
      const imgOpacity = Math.max(0, 1 - lastPanelProgress);
      imageColumn.style.transform = `translateY(${imgY}px)`;
      imageColumn.style.opacity = imgOpacity;
    } else {
      imageColumn.style.transform = '';
      imageColumn.style.opacity = '';
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
