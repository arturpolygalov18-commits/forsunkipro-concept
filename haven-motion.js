(() => {
  const screen = document.querySelector('[data-haven]');
  const assets = window.fuelHavenAssets;
  if (!screen || !assets || document.documentElement.hasAttribute('data-catalog-preview') ||
    document.documentElement.dataset.design === 'assembly') return;

  const stage = screen.querySelector('[data-haven-stage]');
  const heading = screen.querySelector('h1');
  const titleLine = heading.querySelector('.haven-title-line');
  const offer = heading.querySelector('.haven-title-offer');
  const toggle = screen.querySelector('[data-haven-toggle]');
  const introPlayback = screen.hasAttribute('data-haven-intro');
  const liveHome = document.documentElement.hasAttribute('data-home-only');
  const cutoutSet = liveHome ? 'studio' : introPlayback;
  const splitLayout = document.documentElement.dataset.heroLayout === 'split';
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');

  // Each destination is inside the free space above or beside the heading.
  const desktop = [
    { side: 'top', x: .356, y: .47, width: 135, turn: -19 },
    { side: 'top', x: .663, y: .52, width: 125, turn: 23 },
    { side: 'left', x: .67, y: .17, width: 137, turn: -14 },
    { side: 'right', x: .56, y: .24, width: 122, turn: -31 },
    { side: 'left', x: .39, y: .63, width: 129, turn: 17 },
    { side: 'right', x: .66, y: .73, width: 147, turn: 14 },
    { side: 'left', x: .61, y: .99, width: 104, turn: -23 },
    { side: 'right', x: .48, y: .91, width: 112, turn: 21 },
  ];
  const homeDesktop = [
    { side: 'top', x: .315, y: .58, width: 151, turn: -11 },
    { side: 'top', x: .703, y: .37, width: 112, turn: 19 },
    { side: 'left', x: .58, y: .17, width: 155, turn: -16 },
    { side: 'right', x: .60, y: .31, width: 150, turn: 12 },
    { side: 'left', x: .48, y: .98, width: 117, turn: 15 },
    { side: 'right', x: .43, y: 1.03, width: 129, turn: -18 },
  ];
  const handheld = [
    { side: 'top', x: .14, y: .59, width: 92, turn: -20 },
    { side: 'top', x: .37, y: .34, width: 80, turn: 25 },
    { side: 'top', x: .62, y: .65, width: 92, turn: -13 },
    { side: 'top', x: .86, y: .43, width: 83, turn: 27 },
    { side: 'left', x: .5, y: .43, width: 100, turn: 18 },
    { side: 'right', x: .5, y: .6, width: 108, turn: 9 },
  ];
  const homeHandheld = [
    { side: 'top', x: .11, y: .66, width: 89, turn: -18 },
    { side: 'top', x: .35, y: .34, width: 74, turn: 17 },
    { side: 'top', x: .61, y: .58, width: 94, turn: -11 },
    { side: 'top', x: .865, y: .39, width: 82, turn: 22 },
    { side: 'left', x: .45, y: .69, width: 98, turn: 18 },
    { side: 'right', x: .54, y: .87, width: 98, turn: -12 },
  ];
  const splitSlots = [
    [.29, .22, 106, -19], [.76, .18, 95, 21], [.94, .36, 98, -14],
    [.88, .76, 111, -25], [.53, .77, 94, 19], [.10, .63, 91, 14],
  ];
  // Launch and return points are relative to the visible heading, one per part.
  const scenes = liveHome ? [
    {
      parts: [0, 2, 5, 6, 1, 7], shift: 0,
      anchors: [[.36, .32], [.62, .38], [.23, .39], [.71, .44], [.30, .63], [.70, .63]],
    },
    {
      parts: [3, 4, 8, 0, 7, 2], shift: .045,
      anchors: [[.42, .42], [.65, .34], [.30, .41], [.64, .51], [.36, .59], [.72, .59]],
    },
    {
      parts: [1, 3, 6, 5, 4, 8], shift: -.045,
      anchors: [[.33, .40], [.61, .35], [.26, .45], [.66, .43], [.34, .67], [.74, .58]],
    },
  ] : [
    {
      parts: [0, 4, 5, 3, 1, 2, 7, 6], shift: 0,
      anchors: [[.36, .31], [.60, .37], [.22, .34], [.72, .42], [.24, .48], [.71, .45], [.25, .68], [.66, .54]],
    },
    {
      parts: [3, 1, 8, 4, 2, 7, 0, 5], shift: .06,
      anchors: [[.43, .52], [.63, .40], [.52, .48], [.54, .47], [.48, .49], [.58, .54], [.47, .54], [.60, .68]],
    },
    {
      parts: [7, 0, 4, 2, 5, 6, 8, 1], shift: -.05,
      anchors: [[.50, .61], [.63, .47], [.48, .41], [.55, .41], [.37, .46], [.67, .51], [.31, .43], [.70, .58]],
    },
  ];

  function fit(value, start, end) {
    return Math.max(start, Math.min(end, value));
  }

  function place(piece, x, y, width, anchorX, anchorY, turn, launchTurn) {
    piece.style.setProperty('--place-x', x + 'px');
    piece.style.setProperty('--place-y', y + 'px');
    piece.style.setProperty('--width', width + 'px');
    piece.style.setProperty('--launch-x', (anchorX - x) + 'px');
    piece.style.setProperty('--launch-y', (anchorY - y) + 'px');
    piece.style.setProperty('--turn', turn + 'deg');
    piece.style.setProperty('--launch-turn', launchTurn + 'deg');
  }

  function positionPieces() {
    if (!stage.childElementCount) return;
    const bounds = stage.getBoundingClientRect();
    const title = heading.getBoundingClientRect();
    const firstLine = titleLine.getBoundingClientRect();
    const mainLines = offer.getBoundingClientRect();
    const scene = scenes[Number(screen.dataset.havenScene) - 1];
    const narrow = screen.clientWidth <= 500;
    const stacked = window.innerWidth <= 940;
    const split = splitLayout && !stacked;
    const slots = stacked ? (liveHome ? homeHandheld : handheld) : (liveHome ? homeDesktop : desktop);
    const padding = stacked ? 7 : 13;
    const titleLeft = Math.min(firstLine.left, mainLines.left);
    const titleRight = Math.max(firstLine.right, mainLines.right);
    const titleTop = title.top - bounds.top;
    if (split) {
      const startX = Math.max(title.right - bounds.left + 12, bounds.width * .49);
      const width = bounds.width - startX;
      Array.from(stage.children).forEach((piece, index) => {
        const slot = splitSlots[index];
        piece.hidden = !slot;
        if (!slot) return;
        const [x, y, size, turn] = slot;
        const [naturalWidth, naturalHeight] = window.fuelCutoutSize(scene.parts[index], cutoutSet);
        const ratio = naturalWidth / naturalHeight;
        const diagonal = Math.min(size, width * .24);
        const limit = diagonal / 2 + 12;
        place(
          piece, startX + fit(width * x, limit, width - limit), bounds.height * y,
          diagonal / Math.hypot(1, 1 / ratio),
          startX + width * (.24 + x * .55), bounds.height * (.35 + y * .32),
          turn, turn + (index % 2 ? 40 : -38),
        );
      });
      return;
    }
    let anchors = scene.anchors;
    if (stacked) {
      const byX = [...anchors].sort(([left], [right]) => left - right);
      anchors = liveHome
        ? [byX[0], byX[1], byX[4], byX[5], byX[2], byX[3]]
        : [byX[0], byX[2], byX[5], byX[7], byX[1], byX[6]];
    }

    Array.from(stage.children).forEach((piece, index) => {
      const slot = slots[index];
      const [naturalWidth, naturalHeight] = window.fuelCutoutSize(scene.parts[index], cutoutSet);
      piece.hidden = !slot || (narrow && slot.side !== 'top');
      if (piece.hidden) return;

      const top = slot.side === 'top';
      const sideLeft = slot.side === 'left';
      const minY = padding;
      const lowerSpread = introPlayback && !stacked && index >= (liveHome ? 4 : 6)
        ? fit((bounds.width - 1020) / 260, 0, 1)
        : 0;
      const restingRoom = 13 + (liveHome ? 39 : 73) * lowerSpread;
      const maxY = top
        ? firstLine.top - bounds.top - (stacked && liveHome ? 16 : padding)
        : Math.min(bounds.height - padding, title.bottom - bounds.top + restingRoom);
      const wantedY = top
        ? minY + (maxY - minY) * (slot.y + scene.shift)
        : titleTop + title.height * (slot.y + scene.shift + lowerSpread * (liveHome ? .17 : .3));
      const desktopLimit = liveHome
        ? fit(102 + (bounds.width - 950) * .13, 98, 172)
        : Math.min(158, 107 + bounds.width * .039);
      const diagonalLimit = stacked ? (liveHome ? 114 : 116) : desktopLimit;
      const upperEdge = Math.min(wantedY - diagonalLimit / 2, maxY - diagonalLimit);
      const useFirstLine = upperEdge < firstLine.bottom - bounds.top + 3;
      const lineLeft = useFirstLine ? titleLeft : mainLines.left;
      const lineRight = useFirstLine ? titleRight : mainLines.right;
      const minX = slot.side === 'right' ? lineRight - bounds.left + padding : padding;
      const maxX = sideLeft ? lineLeft - bounds.left - padding : bounds.width - padding;
      const turn = slot.turn + scene.shift * (index % 2 ? 80 : -120);
      const radians = Math.abs(turn) * Math.PI / 180;
      const aspect = naturalWidth / naturalHeight;
      const projectedWidth = Math.cos(radians) + Math.sin(radians) / aspect;
      const projectedHeight = Math.sin(radians) + Math.cos(radians) / aspect;
      const laneWidth = top && stacked ? bounds.width * .221 : maxX - minX;
      const width = Math.max(0, Math.min(
        slot.width,
        laneWidth / projectedWidth,
        (maxY - minY) / projectedHeight,
        diagonalLimit / Math.hypot(1, 1 / aspect),
      ));
      const halfWidth = width * projectedWidth / 2;
      const halfHeight = width * projectedHeight / 2;
      const wantedX = minX + (maxX - minX) * (slot.x + scene.shift * .4);
      const x = fit(wantedX, minX + halfWidth, maxX - halfWidth);
      const y = fit(wantedY, minY + halfHeight, maxY - halfHeight);

      const [relativeX, relativeY] = anchors[index];
      const anchorX = titleLeft - bounds.left + (titleRight - titleLeft) * relativeX;
      const radius = width * Math.hypot(1, 1 / aspect) / 2;
      const anchorY = Math.min(titleTop + title.height * relativeY, title.bottom - bounds.top + 12 - radius);
      place(piece, x, y, width, anchorX, anchorY, turn, turn + (index % 2 ? 41 : -36));
    });
  }

  function drawScene(index) {
    stage.replaceChildren(...scenes[index].parts.map(tile => {
      const piece = document.createElement('span');
      piece.className = 'haven-part';
      piece.append(window.createFuelCutout(tile, cutoutSet));
      return piece;
    }));
    screen.dataset.havenScene = String(index + 1);
    positionPieces();
  }

  let phase = 'idle';
  let sceneIndex = -1;
  let onScreen = false;
  let userPaused = false;
  let loaded = false;
  let remaining = 250;
  let deadline = 0;
  let timer = null;

  function setPhase(next, duration) {
    phase = next;
    remaining = duration;
    screen.dataset.havenPhase = phase;
  }

  function advance() {
    timer = null;
    if (phase === 'idle') {
      sceneIndex = (sceneIndex + 1) % scenes.length;
      drawScene(sceneIndex);
      setPhase('open', liveHome ? 1740 : introPlayback ? 1070 : 1750);
    } else if (phase === 'open' && introPlayback && !liveHome && sceneIndex === scenes.length - 1) {
      setPhase('still', 0);
    } else if (phase === 'open') {
      setPhase('close', 330);
    } else {
      setPhase('idle', liveHome ? 190 : introPlayback ? 240 : 290);
    }
    reconcile();
  }

  function reconcile() {
    const running = loaded && onScreen && phase !== 'still' && !document.hidden && !userPaused && !motionPreference.matches;
    screen.dataset.havenFrozen = String(!running);
    if (running && timer === null) {
      deadline = performance.now() + remaining;
      timer = setTimeout(advance, remaining);
    } else if (!running && timer !== null) {
      clearTimeout(timer);
      timer = null;
      remaining = Math.max(0, deadline - performance.now());
    }
  }

  function updatePreference() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    if (toggle) toggle.hidden = !loaded || motionPreference.matches;
    if (motionPreference.matches) {
      drawScene(0);
      setPhase('still', 0);
    } else {
      setPhase('idle', 250);
      sceneIndex = -1;
    }
    reconcile();
  }

  toggle?.setAttribute('aria-pressed', 'false');
  toggle?.addEventListener('click', () => {
    userPaused = !userPaused;
    const title = userPaused ? 'Продолжить анимацию' : 'Приостановить анимацию';
    toggle.setAttribute('aria-pressed', String(userPaused));
    toggle.setAttribute('aria-label', title);
    toggle.title = title;
    reconcile();
  });

  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    reconcile();
  }, { threshold: .14 }).observe(screen);
  document.addEventListener('visibilitychange', reconcile);
  motionPreference.addEventListener('change', updatePreference);
  const resize = new ResizeObserver(positionPieces);
  resize.observe(screen);
  resize.observe(heading);
  resize.observe(titleLine);
  resize.observe(offer);
  Promise.allSettled(assets.tiles.map((_, index) => {
    const image = new Image();
    image.src = window.fuelCutoutUrl(index, cutoutSet);
    return image.decode();
  })).then(() => {
    loaded = true;
    updatePreference();
  });
})();
