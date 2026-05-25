export function calculateScore(
  time: number,
  moves: number,
  gridSize: number
): number {
  const baseScore = gridSize * gridSize * 100;
  const timeBonus = Math.max(0, (300 - time) * 10);
  const movesPenalty = Math.max(0, (moves - gridSize * gridSize) * 5);
  return Math.max(0, baseScore + timeBonus - movesPenalty);
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function getStars(score: number): number {
  if (score >= 3000) return 5;
  if (score >= 2500) return 4;
  if (score >= 2000) return 3;
  if (score >= 1500) return 2;
  if (score >= 500) return 1;
  return 0;
}
