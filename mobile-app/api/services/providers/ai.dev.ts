/**
 * Development diagnosis analyzer. Used only when NODE_ENV=development and no real AI service is
 * configured (dev- API key). Produces deterministic, category-appropriate results so the full
 * pipeline — storage, persistence, confidence banding, history — can be exercised without an AI
 * provider. Never active in staging/production.
 */

import crypto from 'node:crypto';

import { RecommendationType } from '@shared/constants/ENUMS';
import { classifyConfidence } from '@shared/constants/CONFIDENCE_THRESHOLDS';

import type { AiAnalysisInput, AiAnalysisOutput, ChatInput } from './ai.provider';

interface DevCondition {
  readonly name: string;
  readonly description: string;
  readonly confidence: number;
  readonly alternatives: readonly { name: string; confidence_score: number }[];
  readonly steps: readonly { type: RecommendationType; description: string }[];
}

const CONDITIONS: Readonly<Record<string, readonly DevCondition[]>> = {
  crop: [
    {
      name: 'Northern Leaf Blight',
      description:
        'Long, cigar-shaped grey-green lesions on the leaves, typical of the fungus Exserohilum turcicum. It spreads in warm, humid weather and reduces yield if it reaches the upper leaves before grain fill.',
      confidence: 0.88,
      alternatives: [
        { name: 'Grey Leaf Spot', confidence_score: 0.34 },
        { name: 'Common Rust', confidence_score: 0.18 },
      ],
      steps: [
        { type: RecommendationType.TREATMENT, description: 'Apply a mancozeb- or azoxystrobin-based fungicide within 3 days, repeating after 10–14 days if lesions continue to spread.' },
        { type: RecommendationType.TREATMENT, description: 'Remove and burn heavily infected lower leaves to slow spread up the plant.' },
        { type: RecommendationType.PREVENTION, description: 'Rotate away from maize for at least one season and plant a resistant variety next cycle.' },
      ],
    },
    {
      name: 'Cassava Mosaic Disease',
      description:
        'Yellow-green mosaic patches and leaf distortion caused by cassava mosaic virus, spread by whiteflies and infected cuttings. Growth is stunted and tuber yield drops sharply.',
      confidence: 0.84,
      alternatives: [
        { name: 'Cassava Bacterial Blight', confidence_score: 0.28 },
        { name: 'Nutrient Deficiency (Zinc)', confidence_score: 0.15 },
      ],
      steps: [
        { type: RecommendationType.TREATMENT, description: 'Uproot and destroy severely affected plants — they will not recover and act as a virus reservoir.' },
        { type: RecommendationType.PREVENTION, description: 'Use certified disease-free cuttings for all new planting.' },
        { type: RecommendationType.PREVENTION, description: 'Control whiteflies with yellow sticky traps or neem-based spray around the field edges.' },
      ],
    },
  ],
  livestock: [
    {
      name: 'Lumpy Skin Disease',
      description:
        'Firm, raised skin nodules across the body with fever and reduced appetite, caused by a capripoxvirus spread mainly by biting insects. Highly transmissible within a herd.',
      confidence: 0.86,
      alternatives: [
        { name: 'Dermatophilosis', confidence_score: 0.31 },
        { name: 'Insect Bite Hypersensitivity', confidence_score: 0.17 },
      ],
      steps: [
        { type: RecommendationType.TREATMENT, description: 'Isolate the affected animal immediately and provide supportive care — clean water, shade, and soft feed.' },
        { type: RecommendationType.TREATMENT, description: 'Ask a vet about antibiotic cover for secondary skin infections; there is no direct antiviral treatment.' },
        { type: RecommendationType.PREVENTION, description: 'Vaccinate the rest of the herd and step up insect control around housing.' },
      ],
    },
    {
      name: 'Foot Rot',
      description:
        'Lameness with swollen, foul-smelling tissue between the claws, usually a mixed bacterial infection entering through softened or injured skin in wet conditions.',
      confidence: 0.82,
      alternatives: [
        { name: 'Hoof Abscess', confidence_score: 0.36 },
        { name: 'Laminitis', confidence_score: 0.14 },
      ],
      steps: [
        { type: RecommendationType.TREATMENT, description: 'Clean the hoof, trim away loose tissue, and apply a topical antiseptic such as zinc sulphate solution daily.' },
        { type: RecommendationType.TREATMENT, description: 'A vet-prescribed course of antibiotics is usually needed for moderate to severe cases.' },
        { type: RecommendationType.PREVENTION, description: 'Keep walkways and resting areas dry; run a footbath weekly during the wet season.' },
      ],
    },
  ],
  fish: [
    {
      name: 'White Spot Disease (Ich)',
      description:
        'Tiny white cysts across the skin, fins, and gills caused by the parasite Ichthyophthirius multifiliis. Affected fish flash against surfaces and gasp near the top of the water.',
      confidence: 0.87,
      alternatives: [
        { name: 'Velvet Disease', confidence_score: 0.29 },
        { name: 'Fungal Infection (Saprolegnia)', confidence_score: 0.16 },
      ],
      steps: [
        { type: RecommendationType.TREATMENT, description: 'Raise water temperature gradually by 2–3°C and treat the whole pond/tank with a formalin–malachite green product per label rates.' },
        { type: RecommendationType.TREATMENT, description: 'Repeat treatment after 3–4 days to catch parasites leaving their cysts.' },
        { type: RecommendationType.PREVENTION, description: 'Quarantine all new stock for 2 weeks before adding them to the main pond.' },
      ],
    },
    {
      name: 'Fin Rot',
      description:
        'Frayed, discoloured fin edges that progressively erode, typically a bacterial infection following poor water quality or fin damage.',
      confidence: 0.81,
      alternatives: [
        { name: 'Columnaris', confidence_score: 0.33 },
        { name: 'Physical Fin Damage', confidence_score: 0.2 },
      ],
      steps: [
        { type: RecommendationType.TREATMENT, description: 'Do an immediate 30–40% water change and test ammonia and nitrite — correct anything above 0.' },
        { type: RecommendationType.TREATMENT, description: 'Treat with an antibacterial approved for food fish if edges keep receding after water quality is fixed.' },
        { type: RecommendationType.PREVENTION, description: 'Reduce stocking density and avoid sharp surfaces that damage fins.' },
      ],
    },
  ],
  pet: [
    {
      name: 'Sarcoptic Mange',
      description:
        'Intense itching with hair loss, crusting, and reddened skin — most often along ear edges, elbows, and belly — caused by Sarcoptes mites burrowing into the skin.',
      confidence: 0.83,
      alternatives: [
        { name: 'Flea Allergy Dermatitis', confidence_score: 0.35 },
        { name: 'Ringworm', confidence_score: 0.21 },
      ],
      steps: [
        { type: RecommendationType.TREATMENT, description: 'See a vet for an isoxazoline-class antiparasitic (e.g. a chewable mite treatment) — highly effective within days.' },
        { type: RecommendationType.TREATMENT, description: 'Wash bedding in hot water and treat other in-contact pets at the same time.' },
        { type: RecommendationType.PREVENTION, description: 'Keep monthly parasite prevention up to date; mange is contagious to other animals and mildly to people.' },
      ],
    },
    {
      name: 'Ringworm',
      description:
        'Circular patches of hair loss with scaly, sometimes reddened skin, caused by a dermatophyte fungus — not a worm. Spreads by contact and via bedding and brushes.',
      confidence: 0.79,
      alternatives: [
        { name: 'Localised Demodicosis', confidence_score: 0.3 },
        { name: 'Bacterial Folliculitis', confidence_score: 0.22 },
      ],
      steps: [
        { type: RecommendationType.TREATMENT, description: 'Apply a topical antifungal (miconazole/chlorhexidine wash) twice weekly; severe cases need oral antifungals from a vet.' },
        { type: RecommendationType.TREATMENT, description: 'Disinfect grooming tools and bedding with diluted bleach (1:10) or an antifungal cleaner.' },
        { type: RecommendationType.PREVENTION, description: 'Wash hands after handling and keep the pet away from children until lesions resolve — it is zoonotic.' },
      ],
    },
  ],
  plant: [
    {
      name: 'Powdery Mildew',
      description:
        'White, powder-like fungal growth on leaf surfaces and stems that thrives in warm days, cool nights, and still air. Leaves may yellow, twist, and drop early.',
      confidence: 0.89,
      alternatives: [
        { name: 'Downy Mildew', confidence_score: 0.27 },
        { name: 'Spider Mite Damage', confidence_score: 0.13 },
      ],
      steps: [
        { type: RecommendationType.TREATMENT, description: 'Spray affected foliage with a potassium bicarbonate or sulphur-based fungicide, covering both leaf sides, weekly for 3 weeks.' },
        { type: RecommendationType.TREATMENT, description: 'Prune away the worst-affected leaves and dispose of them in the bin, not the compost.' },
        { type: RecommendationType.PREVENTION, description: 'Improve airflow around the plant and water at the base in the morning, keeping foliage dry.' },
      ],
    },
    {
      name: 'Root Rot (Overwatering)',
      description:
        'Wilting despite moist soil, yellowing lower leaves, and brown, soft roots — classic overwatering damage that lets soil fungi attack the root system.',
      confidence: 0.77,
      alternatives: [
        { name: 'Underwatering Stress', confidence_score: 0.24 },
        { name: 'Fusarium Wilt', confidence_score: 0.19 },
      ],
      steps: [
        { type: RecommendationType.TREATMENT, description: 'Remove the plant from its pot, cut away brown mushy roots with clean scissors, and repot into fresh, free-draining mix.' },
        { type: RecommendationType.TREATMENT, description: 'Hold off watering until the top 3–5 cm of soil is dry to the touch.' },
        { type: RecommendationType.PREVENTION, description: 'Use pots with drainage holes and empty saucers 15 minutes after watering.' },
      ],
    },
  ],
};

/** Deterministic pick: the same inputs give the same diagnosis, different inputs vary. */
function pickCondition(input: AiAnalysisInput): DevCondition {
  const pool = CONDITIONS[input.category] ?? CONDITIONS.plant;
  const seed = `${input.category}|${input.speciesOrVariety ?? ''}|${input.symptomsText ?? ''}|${input.imageUrls.length}`;
  const hash = crypto.createHash('sha256').update(seed).digest();
  return pool[hash[0] % pool.length];
}

/** Offline chat reply — enough to exercise the chat pipeline without a provider key. */
export async function devChat(input: ChatInput): Promise<string> {
  const condition = pickCondition({
    category: 'crop',
    language: input.language,
    imageUrls: [],
    symptomsText: input.message,
  });
  return [
    `(Development reply — no AI provider configured.)`,
    ``,
    `On "${input.message.slice(0, 120)}": for a case like ${condition.name}, ${condition.steps[0].description}`,
    ``,
    `Set AI_PROVIDER and the matching API key to get real answers from the AI agronomist.`,
  ].join('\n');
}

export async function devAnalyze(input: AiAnalysisInput): Promise<AiAnalysisOutput> {
  const condition = pickCondition(input);

  return {
    aiResult: {
      top_diagnosis: {
        name: condition.name,
        local_name: null,
        confidence_score: condition.confidence,
        confidence_label: classifyConfidence(condition.confidence),
        description: condition.description,
      },
      alternatives: condition.alternatives,
    },
    recommendations: condition.steps.map((step, index) => ({
      type: step.type,
      step: index + 1,
      description: step.description,
    })),
  };
}
