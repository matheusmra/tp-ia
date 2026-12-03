# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript (static SPA and offline PWA on Vercel, running two TensorFlow.js CNN models locally in the browser)

## Users

- **Primary audience:** Community participants without technical or AI background (groups of 5 to 20 people, varying ages and familiarity with smartphones) attending a 30 to 40 minute outreach workshop.
- **Secondary users (operators):** Computer Science students facilitating the workshop live on a projector/laptop and guiding participants via phones.

## Product Purpose

Demonstrate live, in clear everyday Portuguese without technical jargon, how an image-recognition AI trained only on photos of dogs and cats can be highly confident on familiar pets, fail absurdly on out-of-scope images (foxes, rabbits, cars, drawings, blurry/dark photos), and absorb human/dataset bias when trained on skewed examples.

## Positioning

A real-time, projector-and-mobile interactive workshop workbench powered by two authentic TensorFlow.js CNN models running directly in the browser: zero server uploads, zero cloud inference lag, works offline once cached, and compares a balanced model side by side with an intentionally biased model plus live Grad-CAM attention heatmaps.

## Operating Context

- Live 5-stage 30-40 minute workshop flow:
  1. Apresentacao (5 min): sample training photos showing what the AI studied.
  2. A IA acerta (5 min): guaranteed-hit pet gallery plus live phone camera/file testing.
  3. A IA erra: os limites (10 min): guess-first interactive reveal ("O que voces acham que ela vai responder?") on curated tricky images (fox/wolf/rabbit, person/car/plate, plush/drawing, dark/blurred/cropped).
  4. A IA erra: o vies (10 min): live side-by-side comparison between Normal AI and Biased AI (trained mostly on dark dogs and light cats).
  5. Conversa final e avaliacao rapida (5-10 min): 3 discussion questions and an embedded before/after quick poll with local CSV/JSON export for APC evidence.
- **Unreliable venue connectivity:** must continue serving the models and curated gallery cleanly offline once opened.

## Capabilities and Constraints

- **Strictly non-technical visitor copy:** replace terms like "sigmoid", "convolucao", "acuracia", and "gradiente" with everyday words ("certeza", "padroes", "acertos", "onde a IA olhou"), keeping technical notes only inside an optional facilitator guide toggle.
- **Strict privacy/ethics:** photos uploaded from attendees' phones must be processed solely in browser memory (`<canvas>` + TensorFlow.js) and never persisted or transmitted anywhere.
- **Zero emojis:** strictly no emojis anywhere in code, UI copy, documentation, or generated assets.
- **Vercel compatibility:** pure static build (`dist/`), zero server-side Python runtime required.

## Evidence on Hand

- Reused parameterized CNN architecture (`construir_cnn`, `150x150` RGB, Conv2D + BatchNormalization + MaxPooling2D + GlobalAveragePooling2D + sigmoid output) originally built for PUC Minas Artificial Intelligence List 08.
- Two trained models (`Normal` and `Biased`), >= 30 tested candidate images with exact recorded probabilities, and curated workshop folders in `../imagens_oficina/`.

## Product Principles

1. **Guess before reveal:** build suspense and active audience participation before showing the AI's confident mistake.
2. **Everyday language first:** every label, meter, and takeaway speaks directly to non-specialists; confidence is framed visually between "Gato" and "Cachorro" so the inability to say "I don't know" is unmistakable.
3. **Side-by-side truth:** never ask the audience to take bias on faith; show both models reacting to the exact same photo at the same moment.
4. **Offline-first resilience:** models, curated galleries, and interactive controls remain fast and self-contained inside the browser even if venue Wi-Fi drops.
5. **Privacy by architecture:** participant pet photos stay ephemeral inside local device memory.

## Accessibility & Inclusion

Large touch targets and legible projector-grade typography and contrast for rooms of 5-20 people; clear text labels alongside color cues on certainty meters and comparison cards.

