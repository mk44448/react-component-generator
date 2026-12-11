import { useEffect, useRef } from 'react';

const palette = {
  ink: '#383650',
  wall: '#e3d5ef',
  wallpaper: '#d5c2e7',
  white: '#fff4de',
  floor: '#eac6a1',
  seam: '#c79478',
  wood: '#ad725d',
  blue: '#383e70',
  sky: '#636b9d',
  mint: '#a5d7be',
  green: '#619b83',
  darkGreen: '#3b7065',
  pink: '#e8aebe',
  gold: '#f5d281',
  orange: '#d8894e',
};

function drawMiniroom(ctx: CanvasRenderingContext2D) {
  const p = palette;
  const rect = (color: string, x: number, y: number, width: number, height: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  };
  const box = (color: string, x: number, y: number, width: number, height: number) => {
    rect(p.ink, x, y, width, height);
    rect(color, x + 1, y + 1, width - 2, height - 2);
  };

  // Wallpaper, trim, and staggered floorboards.
  rect(p.wall, 0, 0, 152, 112);
  for (let x = 4; x < 152; x += 14) {
    rect(p.wallpaper, x, 0, 1, 61);
    for (let y = 7; y < 61; y += 13) rect(p.white, x + 4, y, 2, 2);
  }
  rect(p.floor, 0, 65, 152, 47);
  rect(p.wood, 0, 60, 152, 6);
  rect(p.white, 0, 61, 152, 2);
  for (let y = 72; y < 112; y += 8) {
    rect(p.seam, 0, y, 152, 1);
    for (let x = y % 16 === 0 ? 14 : 30; x < 152; x += 32) {
      rect(p.seam, x, y + 1, 1, 7);
      rect(p.white, x + 4, y + 3, 7, 1);
    }
  }

  // Evening window and sill.
  box(p.white, 16, 10, 49, 36);
  box(p.blue, 19, 13, 43, 30);
  rect(p.sky, 20, 33, 41, 9);
  rect('#505785', 20, 34, 7, 8);
  rect('#505785', 25, 30, 8, 12);
  rect('#505785', 49, 36, 12, 6);
  rect(p.gold, 48, 17, 7, 8);
  rect(p.blue, 51, 16, 5, 6);
  rect(p.white, 33, 21, 2, 2);
  rect(p.white, 25, 26, 1, 2);
  rect(p.pink, 56, 29, 2, 1);
  rect(p.white, 39, 13, 2, 30);
  rect(p.white, 20, 27, 41, 2);
  box(p.floor, 13, 44, 54, 4);

  // Shelf with notebooks and a framed star.
  box(p.wood, 94, 18, 44, 4);
  box(p.mint, 97, 7, 5, 11);
  box(p.pink, 102, 8, 5, 10);
  box(p.gold, 107, 10, 5, 8);
  box(p.white, 120, 5, 12, 13);
  rect(p.gold, 125, 8, 2, 7);
  rect(p.gold, 123, 10, 6, 2);
  rect(p.wood, 98, 22, 3, 4);
  rect(p.wood, 132, 22, 3, 4);

  // Rug and wooden desk.
  rect(p.darkGreen, 37, 83, 95, 20);
  rect(p.green, 40, 81, 89, 24);
  rect(p.mint, 43, 84, 83, 18);
  rect(p.green, 46, 87, 77, 12);
  rect(p.mint, 47, 89, 75, 8);
  for (let x = 52; x < 121; x += 12) rect(p.white, x, 92, 3, 2);
  box(p.wood, 34, 60, 6, 24);
  box(p.wood, 95, 60, 6, 24);
  box(p.floor, 29, 57, 78, 7);
  rect(p.white, 31, 58, 74, 2);
  box(p.floor, 85, 64, 13, 15);
  rect(p.wood, 86, 71, 11, 1);
  rect(p.ink, 90, 67, 4, 1);
  rect(p.ink, 90, 74, 4, 1);

  // CRT, terminal cursor, keyboard, and mug.
  box(p.mint, 48, 30, 39, 24);
  box(p.darkGreen, 51, 33, 29, 17);
  rect(p.green, 53, 35, 25, 1);
  rect(p.white, 55, 39, 2, 2);
  rect(p.white, 57, 41, 2, 2);
  rect(p.white, 55, 43, 2, 2);
  rect(p.mint, 62, 43, 6, 2);
  rect(p.green, 82, 46, 2, 2);
  box(p.green, 61, 53, 12, 4);
  box(p.white, 46, 55, 35, 4);
  rect(p.wallpaper, 50, 56, 24, 1);
  box(p.pink, 91, 50, 7, 7);
  rect(p.ink, 98, 51, 2, 4);
  rect(p.white, 93, 46, 1, 2);

  // Potted plant and the workshop cat.
  box(p.pink, 12, 66, 13, 10);
  rect(p.darkGreen, 18, 50, 2, 16);
  rect(p.green, 13, 52, 6, 4);
  rect(p.mint, 11, 50, 4, 3);
  rect(p.green, 20, 56, 6, 4);
  rect(p.darkGreen, 12, 59, 7, 3);
  rect(p.mint, 22, 54, 4, 3);

  const cat = [
    '..X......X......',
    '.XOX....XOX.....',
    '.XOXXXXXXOX.....',
    '.XOOOOOOOOX.....',
    'XOOXOOOXOOOX....',
    'XOWWWPWWWOOX....',
    '.XWWWWWWOOOXXX..',
    '..XXXXXXXXXOOX..',
    '...........XX...',
  ];
  const catColors: Record<string, string> = { X: p.ink, O: p.orange, W: p.white, P: p.pink };
  cat.forEach((row, y) => {
    [...row].forEach((pixel, x) => {
      if (pixel !== '.') rect(catColors[pixel], 105 + x * 2, 71 + y * 2, 2, 2);
    });
  });
}

export function Miniroom() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (context) drawMiniroom(context);
  }, []);

  return (
    <canvas
      ref={canvas}
      className="miniroom-art"
      width={152}
      height={112}
      role="img"
      aria-label="저녁 창가에 오래된 컴퓨터와 주황 고양이가 있는 픽셀 작업실"
    />
  );
}
