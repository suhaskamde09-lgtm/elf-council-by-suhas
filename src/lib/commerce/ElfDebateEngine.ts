import { GoogleGenAI } from '@google/genai';
import {
  ElfId,
  NormalizedProduct,
  ProductEvaluation,
  RecipientInput,
} from '@/types/council';
import { ElfGiftConcept } from '@/lib/commerce/GiftConceptGenerator';

export interface ElfDebateLines {
  opening_statement: string;
  rebuttal: string;
  closing_remark: string;
}

function formatPriceText(p: NormalizedProduct): string {
  if (!p.price) return 'price to be confirmed on Amazon.in';
  return `${p.price.currency} ${Math.round(p.price.amount).toLocaleString()}`;
}

function buildGroundedFallbackDebate(opts: {
  input: RecipientInput;
  concepts: Record<ElfId, ElfGiftConcept>;
  products: Record<ElfId, NormalizedProduct>;
  evaluations: Record<ElfId, ProductEvaluation>;
}): Record<ElfId, ElfDebateLines> {
  const { input, concepts, products, evaluations } = opts;
  const oProd = products.oliver;
  const hProd = products.holly;
  const jProd = products.jingles;

  const oName = oProd.isLiveProduct ? oProd.title : concepts.oliver.concept;
  const hName = hProd.isLiveProduct ? hProd.title : concepts.holly.concept;
  const jName = jProd.isLiveProduct ? jProd.title : concepts.jingles.concept;

  return {
    oliver: {
      opening_statement: oProd.isLiveProduct
        ? `Let's look at the actual numbers. I found "${oName}"${oProd.brand ? ` by ${oProd.brand}` : ''} at ${formatPriceText(oProd)}. ${evaluations.oliver.factors.budget.note} ${concepts.oliver.rationale}`
        : `Let's stay practical for ${input.ageGroup.toLowerCase()} ${input.relationship.toLowerCase()}. "${oName}" is genuinely useful—${concepts.oliver.rationale} Use the Amazon.in search link to check live pricing under ${input.maxBudget} ${input.currency}.`,
      rebuttal: `Holly's "${hName}" is thoughtful and Jingles' "${jName}" is playful, but mine delivers day-to-day usefulness without clutter.`,
      closing_remark: `Practicality and budget discipline win every time.`,
    },
    holly: {
      opening_statement: hProd.isLiveProduct
        ? `A gift should carry warmth, Oliver! I found "${hName}"${hProd.brand ? ` by ${hProd.brand}` : ''} (${formatPriceText(hProd)}). ${concepts.holly.rationale}`
        : `A gift should communicate care, Oliver! "${hName}" speaks straight to their heart—${concepts.holly.rationale}`,
      rebuttal: `Oliver is focused on utility with "${oName}" and Jingles wants surprise with "${jName}", but "${hName}" is the one they will remember emotionally.`,
      closing_remark: `People remember how a gift made them feel, Santa.`,
    },
    jingles: {
      opening_statement: jProd.isLiveProduct
        ? `WAIT A SECOND! Look at "${jName}" (${formatPriceText(jProd)})! ${concepts.jingles.rationale} Nobody expects this!`
        : `BORING! Hear me out: "${jName}"! ${concepts.jingles.rationale} Check Amazon.in—this is way more memorable!`,
      rebuttal: `Okay, Oliver's "${oName}" is sensible and Holly's "${hName}" is sweet—so why not pick "${jName}" and actually make them grin?!`,
      closing_remark: `Surprise factor wins December!`,
    },
  };
}

export async function generateElfDebate(opts: {
  input: RecipientInput;
  concepts: Record<ElfId, ElfGiftConcept>;
  products: Record<ElfId, NormalizedProduct>;
  evaluations: Record<ElfId, ProductEvaluation>;
}): Promise<Record<ElfId, ElfDebateLines>> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const fallback = buildGroundedFallbackDebate(opts);

  if (!apiKey || opts.input.forceDemo) {
    return fallback;
  }

  try {
    const client = new GoogleGenAI({ apiKey });
    const describe = (elf: ElfId) => {
      const p = opts.products[elf];
      const ev = opts.evaluations[elf];
      if (!p.isLiveProduct) {
        return `${elf.toUpperCase()}: Concept="${opts.concepts[elf].concept}", LiveAmazonProduct=Unavailable (Search Link Only), Rationale="${opts.concepts[elf].rationale}"`;
      }
      return `${elf.toUpperCase()}: Title="${p.title}", Brand="${p.brand ?? 'Unknown'}", Price=${formatPriceText(p)}, Rating=${p.rating ?? 'N/A'}, Reviews=${p.reviewCount ?? 'N/A'}, WithinBudget=${ev.withinBudget}, Score=${ev.totalScore}/100`;
    };

    const prompt = `Write a lively, concise debate between Oliver (Practical), Holly (Sentimental), and Jingles (Chaotic) grounded STRICTLY in the retrieved product facts below.

RECIPIENT: ${opts.input.ageGroup} ${opts.input.relationship}, interests: ${opts.input.interests.join(', ')}, personality: ${opts.input.personality.join(', ')}, max budget: ${opts.input.maxBudget} ${opts.input.currency}.

CANDIDATES:
${describe('oliver')}
${describe('holly')}
${describe('jingles')}

STRICT GROUNDING RULES:
- Do NOT invent product specifications, prices, ratings, or features not listed above.
- Each elf must reference their actual item/concept, why it fits the recipient & budget, and mention a limitation or counter the other two elves by name.

Return ONLY valid JSON:
{
  "oliver": { "opening_statement": "...", "rebuttal": "...", "closing_remark": "..." },
  "holly": { "opening_statement": "...", "rebuttal": "...", "closing_remark": "..." },
  "jingles": { "opening_statement": "...", "rebuttal": "...", "closing_remark": "..." }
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
    const parsed = JSON.parse(raw) as Record<string, Partial<ElfDebateLines>>;

    const norm = (elf: ElfId): ElfDebateLines => ({
      opening_statement:
        parsed[elf]?.opening_statement?.trim() || fallback[elf].opening_statement,
      rebuttal: parsed[elf]?.rebuttal?.trim() || fallback[elf].rebuttal,
      closing_remark:
        parsed[elf]?.closing_remark?.trim() || fallback[elf].closing_remark,
    });

    return {
      oliver: norm('oliver'),
      holly: norm('holly'),
      jingles: norm('jingles'),
    };
  } catch {
    return fallback;
  }
}
