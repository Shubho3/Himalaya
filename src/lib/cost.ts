export interface RunningCost {
  kwhPerDay: number;
  costPerDay: number;
  costRounded: number;
}

export function calculateRunningCost(
  watts: number,
  hoursPerDay: number,
  ratePerUnit: number,
): RunningCost {
  const safeWatts = Math.max(0, watts);
  const safeHours = Math.max(0, hoursPerDay);
  const safeRate = Math.max(0, ratePerUnit);
  const kwhPerDay = (safeWatts * safeHours) / 1000;
  const costPerDay = kwhPerDay * safeRate;

  return {
    kwhPerDay,
    costPerDay,
    costRounded: Math.round(costPerDay),
  };
}
