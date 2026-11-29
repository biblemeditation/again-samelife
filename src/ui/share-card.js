// Pledge card drawn on a canvas, plus its text alternative.
import { COPY } from '../content/copy.js';

const W = 1080;
const H = 1350;

export function shareCardAlt({ pledgeText, changes, helpedCount }) {
  return `${COPY.title} 다짐 카드. 나의 다짐: “${pledgeText}”. 내가 바꾼 것 ${changes.length}가지, 함께 좋아지는 사람들 ${helpedCount}가지.`;
}

export function shareText({ pledgeText, campaign }) {
  return `${pledgeText} — ${COPY.title}${campaign?.hashtag ? ` ${campaign.hashtag}` : ''}`;
}

function wrap(ctx, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const ch of text) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line) {
      const cut = line.lastIndexOf(' ');
      if (cut > line.length * 0.5) { lines.push(line.slice(0, cut)); line = line.slice(cut + 1) + ch; }
      else { lines.push(line); line = ch; }
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawShareCard(canvas, { pledgeText, changes, helpedCount, campaign }) {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const navy = '#14213d';
  const yellow = '#ffc800';
  ctx.fillStyle = '#f6f7f4';
  ctx.fillRect(0, 0, W, H);
  // tactile paving band
  ctx.fillStyle = yellow;
  ctx.fillRect(0, 0, W, 210);
  ctx.fillStyle = 'rgba(20,33,61,0.18)';
  for (let y = 18; y < 210; y += 36) for (let x = 18; x < W; x += 36) { ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = navy;
  ctx.font = "88px 'Black Han Sans', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif";
  ctx.textBaseline = 'top';
  ctx.fillText(COPY.title, 72, 62);

  ctx.font = "500 40px 'IBM Plex Sans KR', 'Apple SD Gothic Neo', sans-serif";
  ctx.fillText('나의 다짐', 72, 290);
  ctx.font = "700 66px 'Gowun Batang', 'AppleMyungjo', serif";
  let y = 360;
  for (const line of wrap(ctx, `“${pledgeText}”`, W - 144).slice(0, 5)) { ctx.fillText(line, 72, y); y += 92; }

  y = Math.max(y + 60, 860);
  ctx.fillStyle = navy;
  ctx.fillRect(72, y, W - 144, 4);
  y += 40;
  ctx.font = "500 38px 'IBM Plex Sans KR', 'Apple SD Gothic Neo', sans-serif";
  ctx.fillText(`내가 바꾼 문턱 ${changes.length}가지 · 함께 좋아지는 사람들 ${helpedCount}가지`, 72, y);
  y += 70;
  ctx.font = "400 34px 'IBM Plex Sans KR', 'Apple SD Gothic Neo', sans-serif";
  for (const change of changes.slice(0, 3)) { ctx.fillText(`· ${change}`, 72, y); y += 52; }

  ctx.font = "500 32px 'IBM Plex Sans KR', 'Apple SD Gothic Neo', sans-serif";
  const footer = [campaign?.name, campaign?.hashtag].filter(Boolean).join('  ');
  ctx.fillText(footer || '그 사람은 그대로였습니다. 바뀐 건 세상이었습니다.', 72, H - 100);
}
