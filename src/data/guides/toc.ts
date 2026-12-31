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
  'padmanabhaswamy': ['know', 'why', 'inside', 'day', 'rules', 'reach', 'stay', 'when', 'nearby', 'faq'],
  'guruvayur': ['know', 'why', 'inside', 'day', 'darshan', 'rules', 'reach', 'stay', 'when', 'nearby', 'faq'],
  'rameswaram': ['know', 'why', 'inside', 'day', 'darshan', 'reach', 'stay', 'when', 'nearby', 'tips', 'faq'],
  'meenakshi': ['know', 'why', 'inside', 'day', 'reach', 'stay', 'when', 'nearby', 'tips', 'faq'],
  'kedarnath-badrinath': ['know', 'why', 'inside', 'darshan', 'rules', 'reach', 'stay', 'when', 'access', 'nearby', 'tips', 'faq'],
  'kamakhya': ['know', 'why', 'inside', 'day', 'darshan', 'rules', 'reach', 'stay', 'when', 'nearby', 'tips', 'faq'],
  'khatu-shyam': ['know', 'why', 'inside', 'day', 'reach', 'when', 'nearby', 'tips', 'faq'],
  'dwarka': ['know', 'why', 'inside', 'day', 'darshan', 'reach', 'stay', 'when', 'access', 'nearby', 'tips', 'faq'],
  'banke-bihari': ['know', 'why', 'inside', 'day', 'darshan', 'rules', 'reach', 'when', 'access', 'nearby', 'tips', 'faq'],
  'srisailam': ['know', 'why', 'inside', 'day', 'darshan', 'rules', 'reach', 'stay', 'when', 'nearby', 'tips', 'faq'],
  'omkareshwar': ['know', 'why', 'inside', 'day', 'darshan', 'rules', 'reach', 'stay', 'when', 'access', 'nearby', 'tips', 'faq'],
  'amarnath': ['know', 'why', 'inside', 'darshan', 'rules', 'reach', 'stay', 'when', 'access', 'nearby', 'tips', 'faq'],
}
