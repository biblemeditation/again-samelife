// Chapter 4 easy-read rewrite: score the player's choices.

export function scoreRewrite(items, picks) {
  let correct = 0;
  const missed = [];
  items.forEach((item, i) => {
    const chosen = item.options[picks[i]];
    if (chosen?.easiest) correct += 1;
    else if (chosen?.principle && !missed.includes(chosen.principle)) missed.push(chosen.principle);
  });
  return { correct, total: items.length, missedPrinciples: missed };
}

export function rewriteFeatures(score) {
  return score.correct >= score.total - 1 ? ['easy-notice'] : [];
}
