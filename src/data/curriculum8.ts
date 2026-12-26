import type { UnitData } from '../types';
import { GRADE_8A_PART1_UNITS } from './curriculum8a_part1';
import { GRADE_8A_PART2_UNITS } from './curriculum8a_part2';
import { GRADE_8A_EXTRAS } from './curriculum8aExtras';
import { GRADE_8B_PART1_UNITS } from './curriculum8b_part1';
import { GRADE_8B_PART2_UNITS } from './curriculum8b_part2';
import { GRADE_8B_EXTRAS } from './curriculum8bExtras';

const GRADE_8A_FULL_UNITS: UnitData[] = [...GRADE_8A_PART1_UNITS, ...GRADE_8A_PART2_UNITS];
const GRADE_8B_FULL_UNITS: UnitData[] = [...GRADE_8B_PART1_UNITS, ...GRADE_8B_PART2_UNITS];

export const GRADE_8_UNITS: UnitData[] = [
  ...GRADE_8A_FULL_UNITS.map((unit) => {
    const extra = GRADE_8A_EXTRAS[unit.id];
    return extra ? { ...unit, reading: extra.reading, phonicsQuiz: extra.phonicsQuiz } : unit;
  }),
  ...GRADE_8B_FULL_UNITS.map((unit) => {
    const extra = GRADE_8B_EXTRAS[unit.id];
    return extra ? { ...unit, reading: extra.reading, phonicsQuiz: extra.phonicsQuiz } : unit;
  }),
];
