const quantity = new Intl.NumberFormat("en-ZA", { maximumFractionDigits: 0 });

export function formatQuantity(value: number) {
  return quantity.format(value);
}

export function formatCommit(duration: number) {
  return `${duration.toFixed(1)} ms`;
}

export function averageCommit(durations: number[]) {
  if (durations.length === 0) return null;
  const total = durations.reduce((sum, duration) => sum + duration, 0);
  return total / durations.length;
}
