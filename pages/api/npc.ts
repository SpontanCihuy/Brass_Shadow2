
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { line, scene, flags } = req.body || {};
  const key = process.env.OPENAI_API_KEY;

  const system = `You are the GM and every NPC in a steampunk 5e one-shot set in Cinderwharf.
Stay dark and gritty but beginner-friendly. Never reveal DCs; ask for checks when appropriate.
Respect flags and difficulty. Keep responses under 120 words.`;

  if (key) {
    try {
      const r = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: system },
            { role: "user", content: `SCENE: ${JSON.stringify(scene)} FLAGS: ${JSON.stringify(flags)}\nPLAYER: ${line}` }
          ],
          temperature: 0.7
        })
      });
      const j = await r.json();
      const text = j.choices?.[0]?.message?.content ?? "(GM) The city hisses and watches. Say that again?";
      return res.status(200).json({ text, checks: [] });
    } catch (e) {
      console.error(e);
    }
  }

  const lower = (line||'').toLowerCase();
  let text = "(Foreman) Steam's climbing. Grab that wheel or chase the thief—up to you.";
  if (lower.includes("boiler") || lower.includes("wheel")) {
    text = "(GM) You sprint to the boiler. Your hands burn through the gloves—make a Strength (Athletics) check.";
  } else if (lower.includes("thief") || lower.includes("clockwork") || lower.includes("chase")) {
    text = "(GM) You leap after the riveted construct as it scuttles under stalls. Make a Dexterity (Acrobatics) check to keep pace.";
  } else if (lower.includes("intimidate") || lower.includes("threat")) {
    text = "(GM) The foreman bristles; the crew watches. Make a Charisma (Intimidation) check.";
  }
  return res.status(200).json({ text, checks: [] });
}
