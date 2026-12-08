function pointsFor(question, isCorrect, elapsedMs) {
  if (!isCorrect) return 0;
  if (elapsedMs < 0) elapsedMs = 0;
  const base = question.points || 1000;
  const limit = question.time_limit_ms || 30000;
  if (elapsedMs >= limit) return 100;
  const bonus = Math.floor(((limit - elapsedMs) / limit) * 500);
  return 500 + bonus;
}

module.exports = { pointsFor };