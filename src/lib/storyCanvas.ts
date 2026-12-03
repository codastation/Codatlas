import {
  type PartnerMeta,
  type CoupleSyncResult,
  computeRadarValues,
} from '../data/mbtiData';

export type StoryResolution = '1K' | '2K' | '4K';

const RESOLUTION_MAP: Record<StoryResolution, { width: number; height: number; scale: number }> = {
  '1K': { width: 1080, height: 1920, scale: 1 },
  '2K': { width: 1440, height: 2560, scale: 1440 / 1080 },
  '4K': { width: 2160, height: 3840, scale: 2 },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function getFirstName(fullName: string, fallback: string): string {
  const cleaned = (fullName || '').trim();
  if (!cleaned) return fallback;
  return cleaned.split(/\s+/)[0];
}

export async function downloadStoryPng(params: {
  metaA: PartnerMeta;
  metaB: PartnerMeta;
  sync: CoupleSyncResult;
  resolution: StoryResolution;
  backdropImageUrl?: string | null;
}): Promise<void> {
  const { metaA, metaB, sync, resolution, backdropImageUrl } = params;
  const spec = RESOLUTION_MAP[resolution];
  const canvas = document.createElement('canvas');
  canvas.width = spec.width;
  canvas.height = spec.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Não foi possível inicializar o renderizador de imagem.');
  }

  ctx.scale(spec.scale, spec.scale);
  const W = 1080;
  const H = 1920;

  const firstNameA = getFirstName(metaA.config.name, 'Pessoa A');
  const firstNameB = getFirstName(metaB.config.name, 'Pessoa B');

  // 1. Human Atlas Cobalt -> Indigo -> Teal Diagonal Gradient
  const baseGrad = ctx.createLinearGradient(0, 0, W, H);
  baseGrad.addColorStop(0, '#1D4ED8');
  baseGrad.addColorStop(0.52, '#4338CA');
  baseGrad.addColorStop(1, '#0D9488');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle MBTI chromatic glow inflection
  const mbtiGlowA = ctx.createRadialGradient(140, 260, 40, 140, 260, 760);
  mbtiGlowA.addColorStop(0, `${metaA.palette.primary}38`);
  mbtiGlowA.addColorStop(1, 'rgba(12, 12, 14, 0)');
  ctx.fillStyle = mbtiGlowA;
  ctx.fillRect(0, 0, W, H);

  const mbtiGlowB = ctx.createRadialGradient(940, 1650, 40, 940, 1650, 820);
  mbtiGlowB.addColorStop(0, `${metaB.palette.primary}34`);
  mbtiGlowB.addColorStop(1, 'rgba(12, 12, 14, 0)');
  ctx.fillStyle = mbtiGlowB;
  ctx.fillRect(0, 0, W, H);

  // 2. Optional couple photo softly blended under vibrant veil
  if (backdropImageUrl) {
    try {
      const img = await loadImage(backdropImageUrl);
      const scaleCover = Math.max(W / img.width, H / img.height);
      const dw = img.width * scaleCover;
      const dh = img.height * scaleCover;
      ctx.save();
      ctx.globalAlpha = 0.24;
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      ctx.restore();

      const veil = ctx.createLinearGradient(0, 0, W, H);
      veil.addColorStop(0, 'rgba(29, 78, 216, 0.78)');
      veil.addColorStop(1, 'rgba(11, 16, 27, 0.74)');
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, W, H);
    } catch {
      // Proceed cleanly with pure gradient
    }
  }

  // Subtle bottom vignette for legibility
  const vignette = ctx.createLinearGradient(0, 0, 0, H);
  vignette.addColorStop(0, 'rgba(12, 12, 14, 0.14)');
  vignette.addColorStop(0.55, 'rgba(12, 12, 14, 0.04)');
  vignette.addColorStop(1, 'rgba(12, 12, 14, 0.38)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);

  // 3. Header Brand Eyebrow + Both MBTIs
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.font = '800 22px "Inter", sans-serif';
  ctx.fillText(`CODA HUMAN ATLAS · ${sync.relationship.shortLabel.toUpperCase()}`, 88, 120);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(`${metaA.mbti.code} × ${metaB.mbti.code}`, W - 88, 120);

  // 4. Archetype Hero
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 78px "Syne", "Inter", sans-serif';
  const archLines = wrapText(ctx, sync.archetype, 900);
  let yCursor = 235;
  archLines.slice(0, 2).forEach((line) => {
    ctx.fillText(line, 88, yCursor);
    yCursor += 84;
  });

  // Crisp White Divider Bar
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(88, yCursor - 22, 120, 6);

  // Giant Sync Score + First Names & MBTIs
  const scoreY = yCursor + 125;
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 154px "Syne", "Inter", sans-serif';
  ctx.fillText(`${sync.score}%`, 84, scoreY);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.font = '800 32px "Inter", sans-serif';
  ctx.fillText(
    `${firstNameA.toUpperCase()} (${metaA.mbti.code}) & ${firstNameB.toUpperCase()} (${metaB.mbti.code})`,
    88,
    scoreY + 52
  );

  ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(
    `${sync.relationship.shortLabel.toUpperCase()} · ${metaA.mbti.group.toUpperCase()} × ${metaB.mbti.group.toUpperCase()}`,
    88,
    scoreY + 90
  );

  // 5. Mini SVG-Exact 5-Axis Radar Glass Card
  const radarBoxY = Math.max(700, scoreY + 124);
  const radarBoxH = 420;
  drawRoundedRect(ctx, 88, radarBoxY, W - 176, radarBoxH, 38);
  ctx.fillStyle = 'rgba(12, 12, 14, 0.28)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const rCx = W / 2;
  const rCy = radarBoxY + 218;
  const rScale = 1.04;
  const targets = [
    [rCx, rCy - 130 * rScale],
    [rCx + 140 * rScale, rCy - 50 * rScale],
    [rCx + 100 * rScale, rCy + 100 * rScale],
    [rCx - 100 * rScale, rCy + 100 * rScale],
    [rCx - 140 * rScale, rCy - 50 * rScale],
  ];

  [1, 0.66, 0.33].forEach((ratio, idx) => {
    ctx.beginPath();
    targets.forEach(([tx, ty], i) => {
      const px = rCx + (tx - rCx) * ratio;
      const py = rCy + (ty - rCy) * ratio;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.strokeStyle = idx === 0 ? 'rgba(255,255,255,0.34)' : 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  });

  targets.forEach(([tx, ty]) => {
    ctx.beginPath();
    ctx.moveTo(rCx, rCy);
    ctx.lineTo(tx, ty);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  const drawPoly = (meta: PartnerMeta, fill: string, stroke: string) => {
    const vals = computeRadarValues(meta).map((v) => (v > 1 ? v / 100 : v));
    ctx.beginPath();
    targets.forEach(([tx, ty], i) => {
      const px = rCx + (tx - rCx) * vals[i];
      const py = rCy + (ty - rCy) * vals[i];
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 4;
    ctx.stroke();
  };

  drawPoly(metaA, 'rgba(255, 255, 255, 0.28)', '#FFFFFF');
  drawPoly(metaB, 'rgba(255, 215, 0, 0.24)', '#FFE082');

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.font = '600 19px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Urgência', rCx, rCy - 150);
  ctx.textAlign = 'left';
  ctx.fillText('Fala', rCx + 158, rCy - 50);
  ctx.textAlign = 'center';
  ctx.fillText('Silêncio', rCx + 116, rCy + 136);
  ctx.fillText('Autonomia', rCx - 116, rCy + 136);
  ctx.textAlign = 'right';
  ctx.fillText('Vínculo', rCx - 158, rCy - 50);

  // 6. 7 Quick Viral Tags (2 columns for first 6 tags + 1 full-width 7th tag)
  const tags = sync.viralTags.slice(0, 7);
  const tagsStartY = radarBoxY + radarBoxH + 28;
  const colGap = 20;
  const colW = (W - 176 - colGap) / 2;
  const rowH = 74;

  tags.forEach((tag, idx) => {
    const isLastFullWidth = idx === 6;
    const row = Math.floor(idx / 2);
    const col = idx % 2;
    const tx = isLastFullWidth ? 88 : 88 + col * (colW + colGap);
    const ty = tagsStartY + row * 88;
    const tw = isLastFullWidth ? W - 176 : colW;

    drawRoundedRect(ctx, tx, ty, tw, rowH, 20);
    ctx.fillStyle = 'rgba(12, 12, 14, 0.26)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFE082';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText(`0${idx + 1}`, tx + 24, ty + 45);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 21px "Inter", sans-serif';
    ctx.fillText(tag, tx + 66, ty + 45);
  });

  // 7. Footer Watermark
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(`${firstNameA} (${metaA.mbti.code}) × ${firstNameB} (${metaB.mbti.code})`, 88, H - 72);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.font = '600 22px "Inter", sans-serif';
  ctx.fillText('Coda Human Atlas • @codastation_', W - 88, H - 72);

  // Trigger download
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  const slugA = metaA.mbti.code.toLowerCase();
  const slugB = metaB.mbti.code.toLowerCase();
  const relSlug = sync.relationship.key.replace(/_/g, '-');
  link.download = `coda-human-atlas-${relSlug}-${slugA}-${slugB}-${resolution.toLowerCase()}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
