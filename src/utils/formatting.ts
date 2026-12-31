export function formatXp(xp: number): string {
  return `${xp.toLocaleString()} XP`;
}

export function formatStreak(days: number): string {
  return days === 1 ? '1 day' : `${days} days`;
}

export function clampProgress(value: number, max: number): number {
  if (max <= 0) {
    return 0;
  }
  return Math.max(0, Math.min(1, value / max));
}

export function formatPercent(value: number, max: number): number {
  return Math.round(clampProgress(value, max) * 100);
}

export function getTimeGreeting(date: Date = new Date()): { japanese: string; english: string } {
  const hour = date.getHours();
  if (hour < 12) {
    return { japanese: 'おはよう！', english: 'Good morning' };
  }
  if (hour < 18) {
    return { japanese: 'こんにちは！', english: 'Good afternoon' };
  }
  return { japanese: 'こんばんは！', english: 'Good evening' };
}
