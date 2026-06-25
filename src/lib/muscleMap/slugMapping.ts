import type { MuscleId } from '../muscles'

const COSMETIC_SLUGS = new Set([
  'head',
  'hair',
  'hands',
  'feet',
  'knees',
  'tibialis',
  'ankles',
  'neck',
])

/** Maps MuscleMap SVG slugs to app muscle IDs (sub-groups inherit parent activation). */
const SLUG_MUSCLES: Record<string, MuscleId[]> = {
  chest: ['chest'],
  'upper-chest': ['chest'],
  'lower-chest': ['chest'],
  abs: ['abs'],
  'upper-abs': ['abs'],
  'lower-abs': ['abs'],
  biceps: ['biceps'],
  triceps: ['triceps'],
  deltoids: ['shoulders'],
  'front-deltoid': ['shoulders'],
  'rear-deltoid': ['shoulders'],
  obliques: ['obliques'],
  serratus: ['obliques'],
  quadriceps: ['quads'],
  'inner-quad': ['quads'],
  'outer-quad': ['quads'],
  'hip-flexors': ['quads', 'hip_flexors'],
  forearm: ['forearms'],
  trapezius: ['traps'],
  'upper-trapezius': ['traps'],
  'lower-trapezius': ['traps'],
  'upper-back': ['lats'],
  rhomboids: ['lats'],
  'lower-back': ['lower_back'],
  gluteal: ['glutes'],
  hamstring: ['hamstrings'],
  adductors: ['hamstrings'],
  calves: ['calves'],
  'rotator-cuff': ['shoulders'],
}

export function isCosmeticSlug(slug: string): boolean {
  return COSMETIC_SLUGS.has(slug)
}

export function activationForSlug(
  slug: string,
  activations: Record<MuscleId, number>,
): number {
  if (isCosmeticSlug(slug)) return 0
  const muscles = SLUG_MUSCLES[slug]
  if (!muscles?.length) return 0
  return Math.max(...muscles.map((m) => activations[m] ?? 0))
}
