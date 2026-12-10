function pointsFor(question, isCorrect, elapsedMs) {
  if (!isCorrect) return 0;
  if (elapsedMs < 0) elapsedMs = 0;
  const base = question.points || 1000;
  const limit = question.time_limit_ms || 30000;
  if (elapsedMs >= limit) return 0;
  return Math.round(base * ((limit - elapsedMs) / limit));
}

module.exports = { pointsFor };