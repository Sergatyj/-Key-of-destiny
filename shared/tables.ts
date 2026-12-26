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
import {
  CHILD_PL,
  CONSCIOUSNESS_PL,
  DIGIT_PL,
  MISSION_PL,
  MONTHS_PL,
  PERSONAL_YEAR_PL,
  PURPOSE_PL,
  REPORT_QUESTIONS_PL,
  SPHERES_PL,
  YEAR_AREAS_PL,
} from './suicai.pl.js';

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
const PL: typeof RU = {
  CHILD: CHILD_PL,
  CONSCIOUSNESS: CONSCIOUSNESS_PL,
  DIGIT: DIGIT_PL,
  MISSION: MISSION_PL,
  PERSONAL_YEAR: PERSONAL_YEAR_PL,
  PURPOSE: PURPOSE_PL,
  REPORT_QUESTIONS: REPORT_QUESTIONS_PL,
  YEAR_AREAS: YEAR_AREAS_PL,
  SPHERES: SPHERES_PL,
  MONTHS: MONTHS_PL,
};
return { RU, UK, PL };
};

let cache: ReturnType<typeof build> | null = null;
export const tables = (lang: Lang) => {
  cache ??= build();
  return lang === 'uk' ? cache.UK : lang === 'pl' ? cache.PL : cache.RU;
};
