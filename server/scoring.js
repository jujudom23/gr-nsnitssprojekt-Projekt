const MAX_DISTANCE = Math.sqrt(100 ** 2 + 100 ** 2); // Max distans för poängsystemet
const MAX_POINTS = 1000;

function distance(guess, truth) {
  const dx = guess.x - truth.x;
  const dy = guess.y - truth.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function pointsFor(dist) {
    return Math.round(MAX_POINTS * (1 - dist / MAX_DISTANCE));
}

export { distance, pointsFor }