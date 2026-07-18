# UnHooked

UnHooked is a GenAI-powered digital-wellbeing companion that breaks compulsive phone use through **personal friction loops**, rather than generic screen-time limits.

## Hackathon concept

Most digital-wellbeing apps measure usage after the fact or make a user lock their phone. UnHooked treats a distraction episode as a predictable loop: **trigger → default action → tailored off-ramp**. It turns each pattern into a small experiment, such as replacing post-dinner scrolling with a two-minute tea ritual. The product measures interruptions and time returned, not guilt or streaks.

### Working MVP experience

1. A person enters their habit, urge intensity, trigger, feeling, and preferred alternative.
2. The server makes a live call to the Gemini API and returns a structured, personalized micro-intervention.
3. The browser stores the last five generated interventions locally and supplies them as context for future coaching.

## Architecture

The app is dependency-free and runs on Node.js. Its JavaScript follows SOLID-friendly boundaries:

- `validateCheckIn`, `buildCoachRequest`, and `parseCoachResponse` isolate domain validation and Gemini protocol details.
- `CoachApi`, `PauseLog`, and `CoachView` separate network access, client persistence, and rendering.
- `server.mjs` is the composition root and keeps the Gemini API key on the server.

```text
server.mjs            HTTP server and Gemini API boundary
src/server/coaching.js Validation, prompt construction, response parsing
src/main.js           Browser client, local history, and UI rendering
src/styles.css        Responsive visual system
test/coaching.test.js Unit tests for core behaviour
```

## Run and deploy

1. Copy `.env.example` to `.env` and add your Gemini API key from Google AI Studio.
2. Run `npm test`, then `npm start`.
3. Open `http://localhost:3000`.

For deployment, configure `GEMINI_API_KEY` as a private environment variable on a Node-compatible host such as Render, Railway, or Vercel. Never put the key in the browser or commit `.env`.

## GenAI disclosure

UnHooked uses Gemini 2.5 Flash through the server-side `generateContent` API. Gemini receives the current check-in and prior locally-saved intervention titles only to produce the personalized coaching response. The app does not use fabricated AI output when the API is unavailable.
