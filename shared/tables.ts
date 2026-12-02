// Таблицы трактовок на нужном языке.
import type { Lang } from './lang.js';
import { MONTHS, SPHERES } from './planner.js';
import { CHILD, CONSCIOUSNESS, DIGIT, MISSION, PERSONAL_YEAR, PURPOSE, REPORT_QUESTIONS, YEAR_AREAS } from './suicai.js';
import {
  CHILD_UK,
  CONSCIOUSNESS_UK,
  DIGIT_UK,
  MISSION_UK,
  MONTHS_UK,
  PERSONAL_YEAR_UK,
  PURPOSE_UK,
  REPORT_QUESTIONS_UK,
  SPHERES_UK,
  YEAR_AREAS_UK,
} from './suicai.uk.js';

// Таблицы собираются лениво (при первом вызове), чтобы не зависеть от порядка загрузки модулей.
const build = () => {
const RU = { CHILD, CONSCIOUSNESS, DIGIT, MISSION, PERSONAL_YEAR, PURPOSE, REPORT_QUESTIONS, YEAR_AREAS, SPHERES: SPHERES as Record<keyof typeof SPHERES, string>, MONTHS };
const UK: typeof RU = {
  CHILD: CHILD_UK,
  CONSCIOUSNESS: CONSCIOUSNESS_UK,
  DIGIT: DIGIT_UK,
  MISSION: MISSION_UK,
  PERSONAL_YEAR: PERSONAL_YEAR_UK,
  PURPOSE: PURPOSE_UK,
  REPORT_QUESTIONS: REPORT_QUESTIONS_UK,
  YEAR_AREAS: YEAR_AREAS_UK,
  SPHERES: SPHERES_UK,
  MONTHS: MONTHS_UK,
};
return { RU, UK };
};

let cache: ReturnType<typeof build> | null = null;
export const tables = (lang: Lang) => {
  cache ??= build();
  return lang === 'uk' ? cache.UK : cache.RU;
};
