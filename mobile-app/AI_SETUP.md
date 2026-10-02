# YieldShield — AI Setup & Provider Benchmark

The AI is provider-agnostic. Claude, GPT, and Gemini all sit behind one interface, get the **same
prompt and the same response schema**, and are selected by a single environment variable. Switching
models is a config change; benchmarking them is one command.

## Switching provider

Set two variables in `api/.env` (never in the app — the key must stay server-side):

```bash
AI_PROVIDER=anthropic          # dev | anthropic | openai | google
ANTHROPIC_API_KEY=sk-ant-...   # only the selected provider's key is needed
# AI_MODEL=claude-opus-5       # optional: override the default model
```

| `AI_PROVIDER` | Key variable | Default model | Get a key |
|---|---|---|---|
| `dev` | — | built-in offline analyzer | no key needed |
| `anthropic` | `ANTHROPIC_API_KEY` | `claude-opus-5` | console.anthropic.com |
| `openai` | `OPENAI_API_KEY` | `gpt-5.6-terra` | platform.openai.com |
| `google` | `GOOGLE_API_KEY` | `gemini-3.1-pro` | aistudio.google.com |

`AI_PROVIDER=dev` (the default) runs the built-in analyzer so the app works offline with no key and
no spend. Both diagnosis and chat follow this setting.

After editing `.env`, restart the API — env vars are read at startup.

### A cheaper model for chat

Chat is a real share of the bill because it replays up to 10 turns of history on every message, but
it rarely needs the tier that diagnosis does. `AI_CHAT_PROVIDER` and `AI_CHAT_MODEL` override the
provider for chat only; both fall back to the diagnosis setting when unset.

```bash
AI_PROVIDER=anthropic
AI_MODEL=claude-opus-5         # diagnosis: accuracy earns its cost here
AI_CHAT_MODEL=claude-haiku-4-5 # chat: conversational, far cheaper
```

Pointing `AI_CHAT_PROVIDER` at a different vendor works too — set `AI_CHAT_MODEL` as well, or it
falls back to that vendor's default model.

### When the provider is busy

Providers turn requests away when a model is overloaded (HTTP 429/503), free-tier traffic first,
and usually recover within seconds. The server therefore retries a busy or timed-out call with a
short backoff, inside a time budget that stays below the app's own timeout (diagnosis 100s of the
app's 120s, chat 38s of 45s). A wrong key, an unknown model, or a declined request fails at once.

Set a backup model on the same provider to make this much more effective, since a different model
usually sits in a different capacity pool:

```bash
AI_MODEL=gemini-3.5-flash-lite
AI_FALLBACK_MODEL=gemini-3.7-flash   # tried once after the main model fails twice
```

Each retry is logged as `ai_retry` with the reason, and `ai_diagnosis_ok` / `ai_chat_ok` record the
model that actually answered.

## What you can and can't test without a key

The `dev` analyzer returns a realistic-looking diagnosis, but it **never looks at the photo** — it
derives a canned result from the category. So without a key you can verify every part of the system
*except the part that matters most*:

| Testable on `dev` | Needs a real key |
|---|---|
| Upload, storage, and the whole diagnosis flow | Whether the diagnosis is *correct* |
| Result screen, alternatives, outcome tracking | Confidence that reflects real uncertainty |
| Chat send/receive, history, follow-up turns | Chat answers that are actually about your crop |
| Localisation, offline behaviour, error states | The benchmark (it needs real model output) |

## Testing cheaply

**Free — Google AI Studio.** `aistudio.google.com` issues a key with no credit card, and the Flash
models have a free tier (rate-limited, roughly a few requests per minute). Enough to try real
diagnoses and run a small benchmark:

```bash
AI_PROVIDER=google
GOOGLE_API_KEY=...
AI_MODEL=gemini-3.6-flash    # confirm the current free-tier model ID in AI Studio
```

Google changes free-tier quotas and the eligible model list without notice, and **turning on billing
for that Google Cloud project removes the free tier** — so keep the test project unbilled.

**A few dollars — Anthropic or OpenAI.** Both need prepaid credit (usually a $5 minimum), which goes
a long way here. One diagnosis is roughly 3,200 input + 800 output tokens:

| Model | Per diagnosis | 30-photo benchmark |
|---|---|---|
| `claude-opus-5` | ~$0.036 | ~$1.10 |
| `claude-haiku-4-5` | ~$0.007 | ~$0.21 |
| `gpt-5.6-terra` | ~$0.020 | ~$0.60 |

So benchmarking all three providers on 30 photos costs about **$2**, and a minimum top-up covers far
more testing than you'll need to pick a model. Cost only becomes a real design question at
production volume — and by then the benchmark tells you which cheaper model you can safely use.

## Cost at scale

Images dominate the bill. A photo costs roughly `width × height / 750` tokens, so one 1568px photo
is ~2,500 tokens — more than the entire prompt. The app allows **5 images per diagnosis**, so a
user who uploads five photos costs about three times one who uploads two.

Working assumptions below: **2 images per diagnosis** (~5,900 input, ~800 output tokens) and
**15 chat messages per user per month** (~2,450 input, ~400 output, since chat replays 10 turns of
history).

**100 users × 10 diagnoses/month = 1,000 diagnoses + 1,500 chat messages:**

| Model | Diagnoses | Chat | **Total/month** |
|---|---|---|---|
| `claude-opus-5` | $49 | $33 | **~$82** |
| `gpt-5.6-terra` | $27 | $18 | **~$45** |
| `gemini-3.1-pro` | $22 | $14 | **~$36** |
| `claude-haiku-4-5` | $10 | $7 | **~$17** |

Plus infrastructure: Render starter ~$7/month (the free tier sleeps and causes cold starts),
Supabase free-to-$25, object storage ~$1. **Realistically $25–115/month all-in, i.e. $0.25–1.15
per user per month.**

At this scale AI cost is not the constraint. It becomes a business decision at 10,000 users
(100,000 diagnoses/month): ~$4,950/month on Opus versus ~$990 on Haiku.

### Two levers that cut the bill without hurting accuracy

1. **Use a cheaper model for chat than for diagnosis** — set `AI_CHAT_MODEL` (see above). On the
   figures here that removes most of the chat column.
2. **Resize images client-side** to ~1024px on the long edge before upload. Cuts image tokens by
   ~55% and roughly 25–30% off each diagnosis. Don't go below ~1024px — fine detail like early leaf
   spotting is exactly what the model needs to see. *(Not yet implemented in the app.)*

Prompt caching is a poor fit here: the system prompt sits near providers' ~1,024-token cache
minimum, and the images (the expensive part) differ on every request.

### Measuring instead of estimating

The table above is modelled. Real numbers come from two places:

- `npm run bench:ai` reports tokens measured from each provider's usage report.
- Every live request logs `ai_diagnosis_ok` / `ai_chat_ok` with `input_tokens`, `output_tokens`,
  and `cost_usd`. Summing `cost_usd` over a month is your actual bill; if it diverges from the
  provider's invoice, the list prices in `pricing.ts` have moved.

`cost_usd` is `null` for a model absent from that table — a missing figure rather than a wrong one.

## Benchmarking on your own photos

Pricing tables don't tell you which model reads a cassava leaf correctly. This does.

**1. Collect labelled photos.** 20–30 real ones where you already know the answer — ideally
including a few deliberately hard cases (blurry, early-stage, unusual lighting) and one or two
healthy subjects.

**2. Describe them** in `api/bench/cases.json`:

```json
[
  {
    "image": "maize-blight-1.jpg",
    "category": "crop",
    "species": "Maize",
    "symptoms": "grey lesions on lower leaves",
    "expected": ["Northern Leaf Blight", "Exserohilum turcicum"]
  },
  { "image": "healthy-cassava.jpg", "category": "crop", "expected": [] }
]
```

`expected` accepts synonyms — a case passes if the top diagnosis matches any of them. Use
`"expected": []` for a healthy subject (the model should then report low confidence).

**3. Run it** with whichever providers you have keys for:

```bash
cd mobile-app/api
npm run bench:ai -- --cases bench/cases.json --providers anthropic,google,openai
```

Output per provider: accuracy, mean confidence when right vs wrong, median latency, **mean tokens
in/out measured from the provider's own usage report**, and the cost per 1,000 diagnoses those
measured tokens imply at the list prices in `services/providers/ai/pricing.ts`.

Because images dominate input tokens, that cost figure is only representative if your benchmark
photos resemble what users actually upload — same rough resolution, same number per diagnosis.

## Reading the results

Raw accuracy is not the only number that matters. **Confidence calibration** — the gap between
`conf✓` and `conf✗` — decides whether the app's safety net works. A model that is 80% accurate but
reports low confidence when it's wrong is *safer in the field* than one that is 85% accurate and
confidently wrong the rest of the time, because low confidence routes the farmer to a human expert
instead of a wrong treatment.

Weigh, in order: calibration gap → accuracy → latency → cost.

## How accuracy is pursued

- **One shared prompt** (`api/services/providers/ai/prompt.ts`) instructing region-appropriate
  diagnosis, reasoning from visible evidence rather than pattern-matching, and locally obtainable
  treatments.
- **Honest confidence is required**, with explicit bands, because low confidence triggers the
  expert-referral path rather than a guess.
- **Strict JSON schema** enforced natively by each provider, so a malformed reply can't reach a user.
- **Alternative diagnoses** are surfaced so farmers see the second possibility.
- **Vet/extension escalation** is mandated for life-threatening or fast-spreading conditions.
- **Outcome tracking** already captures whether treatments worked — that data is the ground truth
  for future prompt and model tuning.

## A realistic expectation

Photo-based diagnosis is genuinely uncertain: symptoms overlap, early stages look alike, and field
photos are imperfect. Expect a good model in the **80–90%** range on clear photos of common
conditions, lower on early or ambiguous cases. The app is designed around that reality — confidence
is shown, alternatives are listed, and uncertain cases are referred to a human. Claims of
near-perfect accuracy are not achievable with any current model, and designing as though they were
is how farmers get hurt.
