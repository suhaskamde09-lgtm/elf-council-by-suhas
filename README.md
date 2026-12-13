# ELF COUNCIL — Three Elves. Three Opinions. One Santa.

An interactive AI-powered Christmas gift recommendation workshop built for the **AI Sprouts Winter Hackathon**.

Three distinct AI elves—**Oliver** (Practical), **Holly** (Sentimental), and **Jingles** (Chaotic)—debate real gift options before **Santa Claus** evaluates the evidence and selects the winning gift.

---

## Key Features

- **3D-Storybook Interactive Characters**: Oliver, Holly, Jingles, and Santa track your cursor, react to proximity (curious/amazed vs. startled/fear), respond uniquely to left-clicks and right-clicks, perform randomized idle animations, and trigger diagonal **Anime-Style Reaction Cut-Ins** during debates.
- **Amazon India (`amazon.in`) Creators API Integration**:
  - Official OAuth 2.0 (Login with Amazon) `SearchItems` integration in `src/lib/commerce/AmazonCreatorsAdapter.ts` (never deprecated PA-API 5.0).
  - Normalized product schema, hard budget filtering, and weighted multi-factor evaluation (`ProductEvaluator.ts`: Relevance 30%, Budget Fit 25%, Quality Evidence 15%, Practicality 15%, Personal Meaning 10%, Originality 5%).
- **40-Gift Demo Catalog Showcase**:
  - 40 curated demo gifts (10 per character: Oliver, Holly, Jingles, Santa) with saved local illustrations (`public/demo-gifts/*.svg`), realistic INR prices, and real `amazon.in` search links—browseable anytime via **40 Demo Gifts** in the navbar.
- **Optional Gemini AI Reasoning**:
  - Uses `@google/genai` (`gemini-4-hydrogen`) server-side when `GEMINI_API_KEY` is configured.

---

## Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env.local`):

```env
GEMINI_API_KEY=
AMAZON_CREATORS_API_CLIENT_ID=
AMAZON_CREATORS_API_CLIENT_SECRET=
AMAZON_ASSOCIATE_TAG=
```

See [AMAZON_CREATORS_API_SETUP.md](./AMAZON_CREATORS_API_SETUP.md) for obtaining official Amazon India Creators API credentials.

---

## Local Development & Testing

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Run the 10-case commerce & decision engine test suite:

```bash
node scripts/run-tests.js
```

Build for production:

```bash
npm run build
npm run start
```
