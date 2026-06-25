// SVG path data from MuscleMap (MIT) — https://github.com/melihcolpan/MuscleMap
import type { BodyPartPaths, BodySide } from './types'
import maleFrontPaths from './maleFrontPaths.json'
import maleBackPaths from './maleBackPaths.json'

export function getBodyPaths(side: BodySide): BodyPartPaths[] {
  return side === 'front' ? maleFrontPaths : maleBackPaths
}
