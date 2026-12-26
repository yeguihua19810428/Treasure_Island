import type { UnitData } from '../types';
import { GRADE_9A_PART1_UNITS } from './curriculum9a_part1';
import { GRADE_9A_PART2_UNITS } from './curriculum9a_part2';
import { GRADE_9A_EXTRAS } from './curriculum9aExtras';

const GRADE_9A_FULL_UNITS: UnitData[] = [...GRADE_9A_PART1_UNITS, ...GRADE_9A_PART2_UNITS];

export const GRADE_9_UNITS: UnitData[] = GRADE_9A_FULL_UNITS.map((unit) => {
  const extra = GRADE_9A_EXTRAS[unit.id];
  return extra ? { ...unit, reading: extra.reading, phonicsQuiz: extra.phonicsQuiz } : unit;
});
