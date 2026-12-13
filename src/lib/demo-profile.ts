import { RecipientInput } from '@/types/council';

/**
 * Deterministic sample recipient profile for repeatable 2-minute hackathon
 * screen recordings. Uses `forceDemo: true` and a fixed `variationSeed` so
 * every recording run produces consistent, clearly labelled demo catalog items.
 */
export const DEMO_RECIPIENT_PROFILE: RecipientInput = {
  name: 'Aarav',
  ageGroup: 'Young adult',
  relationship: 'Friend',
  interests: ['Photography', 'Travel', 'Music'],
  personality: ['Creative', 'Curious', 'Practical'],
  currency: 'INR',
  minBudget: 1500,
  maxBudget: 4500,
  additionalDetails:
    'Loves weekend road trips, street photography, and analog-inspired gear. Already owns a DSLR.',
  variationSeed: 20261213,
  forceDemo: true,
};
