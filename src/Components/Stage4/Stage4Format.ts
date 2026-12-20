// Display helpers for Stage 4: numbers with units, venue names and plan labels.

import { EFFECT_UNITS, type EffectId, type ManyLabsDataset } from '../../Stage4/Dataset.ts';
import { SAMPLE_PER_GROUP, type Plan } from '../../Stage4/Plan.ts';
import { stage4Effects } from '../../Data/Stage4Effects';
import { localize } from '../../I18n/LocalizedText';
import { t } from '../../I18n/Translate';

/** Formats a number for the effect's unit (1 decimal for points, 2 for the rating scale) with a true minus sign. */
export function formatNumber(value: number, effect: EffectId, signed = true): string {
  const digits = EFFECT_UNITS[effect] === 'points' ? 1 : 2;
  const text = Math.abs(value).toFixed(digits);
  if (Number(text) === 0) return (0).toFixed(digits);
  if (value < 0) return `−${text}`;
  return signed ? `+${text}` : text;
}

/** Formats a value with its unit, e.g. "+3.2 pts". */
export function formatValue(value: number, effect: EffectId, signed = true): string {
  return t(EFFECT_UNITS[effect] === 'points' ? 'stage4.unit.points' : 'stage4.unit.scale', { value: formatNumber(value, effect, signed) });
}

/** Venue identifier with its country and setting, e.g. "UFL (US, in-lab)". */
export function formatVenue(dataset: ManyLabsDataset, venue: number): string {
  return t('stage4.venue', {
    id: dataset.venues.id[venue].toUpperCase(),
    country: t(dataset.venues.us[venue] ? 'stage4.venue.us' : 'stage4.venue.intl'),
    setting: t(dataset.venues.online[venue] ? 'stage4.venue.online' : 'stage4.venue.lab'),
  });
}

/** One-sentence description of a plan, e.g. 'Test "Prepaid tickets". Two groups split by lottery within the same venue. Who: Everyone; 20 per version from 1 venue.' */
export function formatPlan(plan: Plan, medianAge: number): string {
  return t('stage4.plan.sentence', { effect: localize(stage4Effects[plan.effect].name), comparison: t(`stage4.comparison.${plan.comparison}.short`), target: t(`stage4.target.${plan.target}`, { age: medianAge }), size: t(`stage4.size.${plan.size}`, { n: SAMPLE_PER_GROUP }) });
}
