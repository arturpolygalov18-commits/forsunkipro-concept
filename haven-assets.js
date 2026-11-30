window.fuelHavenAssets = {
  "atlas": "assets/haven/fuel-parts.webp",
  "width": 1254,
  "height": 1254,
  "tiles": [
    [
      59,
      20,
      339,
      395
    ],
    [
      441,
      41,
      374,
      371
    ],
    [
      907,
      70,
      306,
      316
    ],
    [
      161,
      439,
      118,
      374
    ],
    [
      486,
      467,
      282,
      327
    ],
    [
      860,
      450,
      381,
      361
    ],
    [
      80,
      859,
      283,
      370
    ],
    [
      429,
      865,
      393,
      345
    ],
    [
      884,
      869,
      331,
      353
    ]
  ]
};

window.fuelHavenAssets.detailSizes = [
  [720, 360], [638, 602], [670, 576], [586, 614], [590, 576],
  [600, 520], [627, 504], [540, 532], [720, 360],
];

window.fuelHavenAssets.studioSizes = [
  [1440, 892], [900, 631], [900, 598], [900, 572], [900, 696],
  [900, 822], [900, 602], [900, 876], [900, 699],
];

window.fuelCutoutUrl = (index, set = false) => {
  if (set === 'studio' && index === 0) return 'assets/catalog-cards/editorial-injector.webp';
  const folder = set === 'studio' ? 'pieces-studio' : set ? 'pieces-hd' : 'pieces';
  return `assets/haven/${folder}/${index}.webp`;
};
window.fuelCutoutSize = (index, set = false) => {
  if (set === 'studio') return window.fuelHavenAssets.studioSizes[index];
  return set ? window.fuelHavenAssets.detailSizes[index] : window.fuelHavenAssets.tiles[index].slice(2);
};

window.createFuelCutout = function createFuelCutout(index, set = false) {
  const [width, height] = window.fuelCutoutSize(index, set);
  const image = document.createElement('img');
  image.className = 'fuel-cutout';
  image.alt = '';
  image.src = window.fuelCutoutUrl(index, set);
  image.width = width;
  image.height = height;
  image.draggable = false;
  return image;
};
