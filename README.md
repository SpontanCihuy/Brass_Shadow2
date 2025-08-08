
# Brass & Shadow — Solo 5e Web App (Starter)

A runnable Next.js starter for your steampunk one-shot with **online AI GM**, grid map, dice/initiative panes, and branching choices.

## Quick start

```bash
npm i
npm run dev
```

Open http://localhost:3000

## AI (online mode)

Set an environment variable before running:

```bash
export OPENAI_API_KEY=sk-...
```

If no key is set, the app falls back to a simple rule-based NPC reply.

## Anonymous saves

Click **Copy Resume Link** — your current state is encoded into the URL hash (no server storage required). Share or keep that link to resume.

## What’s included

- **/pages/index.tsx**: main UI (bright text, clean UI)
- **/pages/api/npc.ts**: NPC/GM endpoint (OpenAI when available, rule-based fallback)
- **/data/**: tiny sample SRD monsters + campaign stub
- **/lib/store.ts**: Zustand store + encode/decode for resume links

## Next steps I can build for you

- Full character builder with “?” stat popovers
- Dice roller with adv/disadv & custom formulas
- Initiative tracker with turn order controls
- Scene graph + content dashboard (web editor)
- More maps (boilerworks, zeppelin, boss arena) and line-of-sight cones
- Difficulty presets that alter DCs/HP/timers across scenes
- Proper auth (magic links) and cloud DB, if desired


---

## Character Builder
Open **/character** to create a character from scratch with **“?” popovers** explaining each ability (STR/DEX/CON/INT/WIS/CHA). Click **Save Character** to store it in-session.

## Dice Roller
- Click any die (d20, d12, d10, d8, d6, d4) to roll.
- **Adv/Dis** buttons roll with advantage/disadvantage on d20.
- **Custom** accepts formulas like `2d6+3` and logs the breakdown.

## Push to GitHub and Deploy
```bash
git init
git add -A
git commit -m "Initial Brass & Shadow"
gh repo create brass-shadow --public --source=. --remote=origin --push   # requires GitHub CLI, or create repo manually
# If you created repo manually instead:
# git remote add origin https://github.com/<you>/brass-shadow.git
# git push -u origin main
```
Then on **Vercel**:
1. Import the GitHub repo.
2. Add env var **OPENAI_API_KEY**.
3. Deploy.


## Difficulty hooks
- DCs in choice prompts reflect `dc + dcOffset` from the current difficulty.
- When you add non-PC combatants in the Initiative panel, their HP is multiplied by the difficulty `hpMultiplier`.
