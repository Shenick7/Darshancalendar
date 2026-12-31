import type { GuideSectionId } from './types'

/**
 * Which temples have a full pilgrim guide, and its sections in page order.
 * Kept small on purpose: the app links to the static guide page instead of bundling the text.
 * tests/guides.test.ts checks this list matches the guides exactly.
 */
export const GUIDE_TOC: Record<string, GuideSectionId[]> = {
  'tirumala': ['know', 'why', 'inside', 'day', 'darshan', 'rules', 'reach', 'stay', 'when', 'access', 'nearby', 'tips', 'faq'],
  'kashi': ['know', 'why', 'inside', 'day', 'darshan', 'rules', 'reach', 'stay', 'when', 'access', 'nearby', 'tips', 'faq'],
  'vaishno-devi': ['know', 'why', 'inside', 'day', 'darshan', 'rules', 'reach', 'stay', 'when', 'access', 'nearby', 'tips', 'faq'],
  'shirdi': ['know', 'why', 'inside', 'day', 'darshan', 'rules', 'reach', 'stay', 'when', 'access', 'nearby', 'tips', 'faq'],
  'golden-temple': ['know', 'why', 'inside', 'day', 'darshan', 'rules', 'reach', 'stay', 'when', 'access', 'nearby', 'tips', 'faq'],
  'ayodhya': ['know', 'why', 'inside', 'reach', 'stay', 'when', 'access', 'nearby', 'tips', 'faq'],
  'mahakal': ['know', 'why', 'inside', 'day', 'darshan', 'rules', 'reach', 'stay', 'when', 'nearby', 'tips', 'faq'],
  'sabarimala': ['know', 'why', 'inside', 'day', 'darshan', 'rules', 'reach', 'stay', 'when', 'access', 'nearby', 'tips', 'faq'],
  'somnath': ['know', 'why', 'inside', 'day', 'darshan', 'rules', 'reach', 'stay', 'when', 'access', 'nearby', 'tips', 'faq'],
  'jagannath': ['know', 'why', 'inside', 'day', 'darshan', 'rules', 'reach', 'stay', 'when', 'access', 'nearby', 'tips', 'faq'],
  'siddhivinayak': ['know', 'why', 'inside', 'day', 'darshan', 'rules', 'reach', 'when', 'nearby', 'tips', 'faq'],
}
