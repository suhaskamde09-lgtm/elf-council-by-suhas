import { NextRequest, NextResponse } from 'next/server';
import { RecipientInput } from '@/types/council';
import { runCouncilPipeline } from '@/lib/commerce/CouncilPipeline';

const VALID_AGE_GROUPS = new Set([
  'Child',
  'Teen',
  'Young adult',
  'Adult',
  'Older adult',
]);

const VALID_RELATIONSHIPS = new Set([
  'Friend',
  'Family',
  'Parent',
  'Sibling',
  'Partner',
  'Colleague',
  'Other',
]);

const VALID_CURRENCIES = new Set(['INR', 'USD', 'EUR', 'GBP', 'CAD', 'AUD']);

function validateInput(body: unknown): { data?: RecipientInput; error?: string } {
  if (!body || typeof body !== 'object') {
    return { error: 'Invalid request body.' };
  }
  const b = body as Record<string, unknown>;

  if (typeof b.ageGroup !== 'string' || !VALID_AGE_GROUPS.has(b.ageGroup)) {
    return { error: 'Please select a valid age group.' };
  }
  if (
    typeof b.relationship !== 'string' ||
    !VALID_RELATIONSHIPS.has(b.relationship)
  ) {
    return { error: 'Please select a valid relationship.' };
  }
  if (!Array.isArray(b.interests) || b.interests.length === 0) {
    return { error: 'Please select at least one interest.' };
  }
  if (!Array.isArray(b.personality) || b.personality.length === 0) {
    return { error: 'Please select at least one personality trait.' };
  }
  if (typeof b.currency !== 'string' || !VALID_CURRENCIES.has(b.currency)) {
    return { error: 'Please select a valid currency.' };
  }

  const maxBudget = Number(b.maxBudget);
  if (!Number.isFinite(maxBudget) || maxBudget <= 0) {
    return { error: 'Maximum budget must be greater than 0.' };
  }

  let minBudget: number | undefined;
  if (b.minBudget !== undefined && b.minBudget !== null && b.minBudget !== '') {
    minBudget = Number(b.minBudget);
    if (!Number.isFinite(minBudget) || minBudget < 0) {
      return { error: 'Minimum budget must be 0 or greater.' };
    }
    if (minBudget > maxBudget) {
      return { error: 'Minimum budget cannot exceed maximum budget.' };
    }
  }

  return {
    data: {
      name: typeof b.name === 'string' ? b.name.trim().slice(0, 60) : undefined,
      ageGroup: b.ageGroup as RecipientInput['ageGroup'],
      relationship: b.relationship as RecipientInput['relationship'],
      interests: b.interests.filter((x): x is string => typeof x === 'string').slice(0, 12),
      personality: b.personality.filter((x): x is string => typeof x === 'string').slice(0, 8),
      currency: b.currency as RecipientInput['currency'],
      minBudget,
      maxBudget,
      additionalDetails:
        typeof b.additionalDetails === 'string'
          ? b.additionalDetails.trim().slice(0, 600)
          : undefined,
      variationSeed:
        typeof b.variationSeed === 'number' ? b.variationSeed : Date.now(),
      forceDemo: b.forceDemo === true,
    },
  };
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload.' }, { status: 400 });
  }

  const { data: input, error } = validateInput(body);
  if (error || !input) {
    return NextResponse.json({ error: error ?? 'Invalid input.' }, { status: 400 });
  }

  try {
    const result = await runCouncilPipeline(input);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to summon the Elf Council.';
    return NextResponse.json(
      {
        error: `Council pipeline error: ${message}`,
        code: 'COUNCIL_PIPELINE_FAILED',
      },
      { status: 502 }
    );
  }
}
