import { GoogleGenAI } from '@google/genai';
import { ElfId, RecipientInput } from '@/types/council';

export interface ElfGiftConcept {
  elf: ElfId;
  concept: string;
  searchQuery: string;
  rationale: string;
}

export interface GeneratedConceptsResult {
  mode: 'live' | 'demo';
  model: string;
  recipientSummary: string;
  concepts: Record<ElfId, ElfGiftConcept>;
}

const INTEREST_CONCEPT_MAP: Record<
  string,
  Record<ElfId, { concept: string; searchQuery: string; rationale: string }[]>
> = {
  Photography: {
    oliver: [
      { concept: 'Portable Photo Printer', searchQuery: 'portable photo printer', rationale: 'Turns digital travel photos into instant physical prints they will actually use.' },
      { concept: 'Camera Lens Cleaning & Care Kit', searchQuery: 'camera lens cleaning kit', rationale: 'Protects their camera gear on every trip.' },
    ],
    holly: [
      { concept: 'Personalized Travel Photo Album', searchQuery: 'personalized travel photo album scrapbook', rationale: 'Preserves cherished travel memories in a tangible keepsake.' },
      { concept: 'Wooden Memory Photo Frame', searchQuery: 'wooden collage photo frame', rationale: 'Displays their favourite captured moments at home.' },
    ],
    jingles: [
      { concept: 'Miniature Instant Camera', searchQuery: 'mini instant camera', rationale: 'Spontaneous, playful physical snapshots anywhere they go!' },
      { concept: 'Prism & Kaleidoscope Lens Filter', searchQuery: 'camera prism lens filter', rationale: 'Creates surreal, unexpected light effects in real photos.' },
    ],
  },
  Books: {
    oliver: [
      { concept: 'Rechargeable Clip-On Book Reading Light', searchQuery: 'rechargeable clip on reading light', rationale: 'Practical eye-saver for late-night reading sessions.' },
      { concept: 'Adjustable Wooden Book Stand', searchQuery: 'adjustable wooden book reading stand', rationale: 'Ergonomic, clutter-free desk reading companion.' },
    ],
    holly: [
      { concept: 'Personalized Leather Bookmark & Journal Set', searchQuery: 'leather bookmark gift journal set', rationale: 'A warm keepsake they hold every time they read.' },
      { concept: 'Custom Book Embosser Stamp', searchQuery: 'custom book embosser stamp', rationale: 'Marks their personal library with lasting meaning.' },
    ],
    jingles: [
      { concept: 'DIY Miniature Book Nook Shelf Insert', searchQuery: 'diy miniature book nook kit', rationale: 'A magical glowing alleyway hiding right between their novels!' },
      { concept: 'Mystery Blind-Date Book Box', searchQuery: 'blind date with a book gift box', rationale: 'Wrapped in clues for maximum literary surprise.' },
    ],
  },
  Gaming: {
    oliver: [
      { concept: 'RGB Headset Stand with USB Hub', searchQuery: 'gaming headset stand usb hub', rationale: 'Keeps their desk organized and headset protected.' },
      { concept: 'Ergonomic Memory-Foam Wrist Rest', searchQuery: 'ergonomic keyboard wrist rest', rationale: 'Protects their wrists during long gaming sessions.' },
    ],
    holly: [
      { concept: 'Cozy Gaming Throw Blanket', searchQuery: 'soft fleece gaming throw blanket', rationale: 'Warm comfort for late-night co-op sessions.' },
      { concept: 'Framed Retro Game Art Poster', searchQuery: 'framed retro video game wall art', rationale: 'Honors their favourite worlds with tasteful wall art.' },
    ],
    jingles: [
      { concept: 'Retro Handheld Mini Arcade Keychain', searchQuery: 'retro mini handheld game console', rationale: 'Instant 8-bit nostalgia right in their pocket!' },
      { concept: 'Glowing Pixel Art Desk Lamp', searchQuery: 'pixel art led desk lamp', rationale: 'Playful animated desk companion nobody expects.' },
    ],
  },
  Travel: {
    oliver: [
      { concept: 'Compression Travel Packing Cubes', searchQuery: 'compression packing cubes travel', rationale: 'Fits more in a carry-on with zero wrinkling.' },
      { concept: 'Universal GaN Travel Adapter', searchQuery: 'universal travel adapter usb c', rationale: 'Essential multi-country charger for every trip.' },
    ],
    holly: [
      { concept: 'Leather Refillable Travel Journal', searchQuery: 'leather travel journal notebook', rationale: 'Captures ticket stubs, sketches, and memories.' },
      { concept: 'Scratch-Off World Travel Map', searchQuery: 'scratch off world map poster', rationale: 'Celebrates every place they have explored.' },
    ],
    jingles: [
      { concept: 'Portable Hand-Press Travel Espresso Maker', searchQuery: 'portable travel espresso maker', rationale: 'Fresh espresso on a mountain or at an airport gate!' },
      { concept: 'Neck Pillow with Funny Travel Mask', searchQuery: 'memory foam travel neck pillow', rationale: 'Comfy, quirky flight survival upgrade.' },
    ],
  },
};

const FALLBACK_CONCEPTS: Record<
  ElfId,
  { concept: string; searchQuery: string; rationale: string }[]
> = {
  oliver: [
    { concept: 'Insulated Stainless Steel Travel Mug', searchQuery: 'insulated stainless steel travel mug', rationale: 'Used daily and built to last for years.' },
    { concept: 'Modular Desk Organizer Tray', searchQuery: 'wooden desk organizer tray', rationale: 'Keeps everyday essentials neat and accessible.' },
  ],
  holly: [
    { concept: 'Handcrafted Memory Keepsake Box', searchQuery: 'wooden keepsake memory box', rationale: 'Holds letters, photos, and treasured mementos.' },
    { concept: 'Cozy Knitted Throw Blanket', searchQuery: 'soft knitted throw blanket gift', rationale: 'A warm comforting gift they feel every day.' },
  ],
  jingles: [
    { concept: 'Mini LED Starry Sky Projector', searchQuery: 'galaxy star projector night light', rationale: 'Turns any bedroom ceiling into a cosmic light show!' },
    { concept: 'Quirky Miniature Desk Terrarium Kit', searchQuery: 'diy glass terrarium kit', rationale: 'Playful tiny world right on their desk.' },
  ],
};

function pickDemoConcept(input: RecipientInput): GeneratedConceptsResult {
  const seed = Math.abs(input.variationSeed ?? 0);
  const primary = input.interests.find((i) => INTEREST_CONCEPT_MAP[i]);
  const pool = primary ? INTEREST_CONCEPT_MAP[primary] : FALLBACK_CONCEPTS;

  const pick = (elf: ElfId, offset: number) => {
    const list = pool[elf] ?? FALLBACK_CONCEPTS[elf];
    const item = list[(seed + offset) % list.length];
    return {
      elf,
      concept: item.concept,
      searchQuery: `${item.searchQuery}${input.maxBudget <= 1200 ? ' under 1000' : ''}`.trim(),
      rationale: item.rationale,
    };
  };

  const nameLabel = input.name?.trim()
    ? `${input.name.trim()} (${input.ageGroup.toLowerCase()} ${input.relationship.toLowerCase()})`
    : `a ${input.personality[0]?.toLowerCase() ?? 'thoughtful'} ${input.ageGroup.toLowerCase()} ${input.relationship.toLowerCase()}`;

  return {
    mode: 'demo',
    model: 'demo-concept-engine',
    recipientSummary: `${nameLabel} into ${input.interests.slice(0, 3).join(', ')}`,
    concepts: {
      oliver: pick('oliver', 0),
      holly: pick('holly', 1),
      jingles: pick('jingles', 0),
    },
  };
}

export async function generateGiftConcepts(
  input: RecipientInput
): Promise<GeneratedConceptsResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || input.forceDemo) {
    return pickDemoConcept(input);
  }

  try {
    const client = new GoogleGenAI({ apiKey });
    const prompt = `You are generating 3 distinct gift concepts and Amazon.in search queries for ELF COUNCIL.

RECIPIENT:
- Name: ${input.name || 'Not specified'}
- Age Group: ${input.ageGroup}
- Relationship: ${input.relationship}
- Interests: ${input.interests.join(', ')}
- Personality: ${input.personality.join(', ')}
- Budget: ${input.minBudget ? `${input.minBudget} to ` : 'Up to '}${input.maxBudget} ${input.currency}
- Notes/Restrictions: ${input.additionalDetails || 'None'}
- Variation Seed: ${input.variationSeed ?? 1}

RULES:
- Oliver (Practical Elf): Useful, durable, everyday value.
- Holly (Sentimental Elf): Personal meaning, memories, warm care.
- Jingles (Chaotic Elf): Surprising, fun, creative, age-appropriate.
- Keep searchQuery concise (2-5 words) suitable for Amazon.in search.
- Respect age appropriateness and any restrictions in Notes.
- Do NOT invent specific product model numbers or fake URLs.

Return ONLY valid JSON:
{
  "recipientSummary": "Short 1-sentence summary",
  "concepts": {
    "oliver": { "concept": "...", "searchQuery": "...", "rationale": "..." },
    "holly": { "concept": "...", "searchQuery": "...", "rationale": "..." },
    "jingles": { "concept": "...", "searchQuery": "...", "rationale": "..." }
  }
}`;

    const interaction = await client.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
    });

    const raw = (interaction.output_text ?? '')
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsed = JSON.parse(raw) as {
      recipientSummary?: string;
      concepts?: Record<string, { concept?: string; searchQuery?: string; rationale?: string }>;
    };

    const fallback = pickDemoConcept(input);
    const normalize = (elf: ElfId): ElfGiftConcept => {
      const c = parsed.concepts?.[elf];
      return {
        elf,
        concept: c?.concept?.trim() || fallback.concepts[elf].concept,
        searchQuery: c?.searchQuery?.trim() || fallback.concepts[elf].searchQuery,
        rationale: c?.rationale?.trim() || fallback.concepts[elf].rationale,
      };
    };

    return {
      mode: 'live',
      model: 'gemini-4-hydrogen',
      recipientSummary: parsed.recipientSummary?.trim() || fallback.recipientSummary,
      concepts: {
        oliver: normalize('oliver'),
        holly: normalize('holly'),
        jingles: normalize('jingles'),
      },
    };
  } catch {
    return pickDemoConcept(input);
  }
}
