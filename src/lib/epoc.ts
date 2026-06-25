/**
 * EPOC (Excess Post-Exercise Oxygen Consumption) estimate.
 * Based on Børsheim & Bahr (2003) intensity-duration model, simplified for UX.
 * Vigorous exercise elevates metabolism 6–15%+ for hours post-exercise.
 */

export interface EpocResult {
  bonus: number
  percent: number
  durationHours: number
  source: string
}

export function calculateEpoc(
  exerciseCalories: number,
  met: number,
  durationMin: number,
): EpocResult {
  let basePercent: number
  if (met < 6) basePercent = 6
  else if (met < 9) basePercent = 10
  else if (met < 12) basePercent = 14
  else basePercent = 16 + Math.min(8, (met - 12) * 1.5)

  const durationFactor = Math.min(1.2, 0.7 + durationMin / 60)
  const percent = Math.round(basePercent * durationFactor * 10) / 10
  const bonus = Math.round(exerciseCalories * (percent / 100))

  const durationHours = met >= 12 ? 4 : met >= 9 ? 3 : 2

  return {
    bonus,
    percent,
    durationHours,
    source: 'Børsheim & Bahr (2003); ACE intensity-duration EPOC model',
  }
}
