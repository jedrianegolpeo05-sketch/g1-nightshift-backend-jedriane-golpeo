const { pointsFor } = require('./points');

test('wrong answer gives 0 points', () => {
  expect(pointsFor({ points: 1000 }, false, 1000)).toBe(0);
});

test('faster answer gives more points', () => {
  const fast = pointsFor({ points: 1000, time_limit_ms: 30000 }, true, 1000);
  const slow = pointsFor({ points: 1000, time_limit_ms: 30000 }, true, 25000);
  expect(fast).toBeGreaterThan(slow);
});