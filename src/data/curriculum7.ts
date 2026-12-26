import type { UnitData } from '../types';
import { GRADE_7A_FULL_UNITS } from './curriculum7a';
import { GRADE_7A_EXTRAS } from './curriculum7aExtras';
import { GRADE_7B_PART1_UNITS } from './curriculum7b_part1';
import { GRADE_7B_PART2_UNITS } from './curriculum7b_part2';
import { GRADE_7B_EXTRAS } from './curriculum7bExtras';

const GRADE_7B_FULL_UNITS: UnitData[] = [...GRADE_7B_PART1_UNITS, ...GRADE_7B_PART2_UNITS];

export const GRADE_7_UNITS: UnitData[] = [
  ...GRADE_7A_FULL_UNITS.map((unit) => {
    const extra = GRADE_7A_EXTRAS[unit.id];
    return extra ? { ...unit, reading: extra.reading, phonicsQuiz: extra.phonicsQuiz } : unit;
  }),
  ...GRADE_7B_FULL_UNITS.map((unit) => {
    const extra = GRADE_7B_EXTRAS[unit.id];
    return extra ? { ...unit, reading: extra.reading, phonicsQuiz: extra.phonicsQuiz } : unit;
  }),
];
