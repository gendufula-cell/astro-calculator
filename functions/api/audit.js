export async function onRequestPost(context) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  try {
    const body = await context.request.json();
    const {
      name, dob, gender, mulank, bhagyank,
      chaldeanTotal, chaldeanCompound, pythagoreanTotal,
      soulUrge, personality, maturity,
      karmicDebts, karmicLessons, pinnacles, planes,
      kua, kuaInfo, alignmentScore
    } = body;

    const apiKey = context.env.GEMINI_API_KEY;

    if (apiKey) {
      const prompt = `You are a senior Vedic Numerologist, Pythagorean Master Numerologist, and Classical Astro-Vastu & Feng Shui Kua Specialist with 20+ years of experience. Write an authoritative, deeply insightful, 100% free personal Deep Numerology, Karmic & Kua Blueprint for this user. Do NOT pitch any paid services, products, or external links.

User Profile:
- Name: ${name} (${gender}), DOB: ${dob}
- Mulank (Psychic): ${mulank}, Bhagyank (Destiny): ${bhagyank}
- Chaldean Name: ${chaldeanCompound} -> ${chaldeanTotal} | Pythagorean Expression: ${pythagoreanTotal}
- Soul Urge (Heart's Desire): ${soulUrge} | Personality Number: ${personality} | Maturity Number: ${maturity}
- Name-to-Birth Alignment Score: ${alignmentScore}%
- Karmic Debt Numbers: ${karmicDebts?.length ? karmicDebts.join(", ") : "None"}
- Karmic Lessons (Missing Name Numbers): ${karmicLessons?.length ? karmicLessons.join(", ") : "None"}
- 4 Pinnacles & Challenges: ${JSON.stringify(pinnacles)}
- Planes of Expression: Physical=${planes?.Physical}, Mental=${planes?.Mental}, Emotional=${planes?.Emotional}, Intuitive=${planes?.Intuitive}
- Kua Number: ${kua} (${kuaInfo?.group}, Element: ${kuaInfo?.element}) | Lucky: ${kuaInfo?.lucky} | Unlucky: ${kuaInfo?.unlucky}

Format strictly in clean HTML using <h4>, <p>, and <ul><li> tags (no markdown, no \`\`\`html fences) with these exact 7 sections:
1. <h4>1. Core Planetary Blueprint (Mulank ${mulank}, Bhagyank ${bhagyank} & Maturity ${maturity})</h4>
2. <h4>2. Inner Soul Urge (${soulUrge}) vs. Outer Personality (${personality}) & Chaldean Vibration (${chaldeanCompound} → ${chaldeanTotal})</h4>
3. <h4>3. Subconscious Blocks: Karmic Debt & Karmic Lessons</h4>
4. <h4>4. Life Phases: Four Pinnacles & Challenges Roadmap</h4>
5. <h4>5. Planes of Expression (Physical, Mental, Emotional & Intuitive Wiring)</h4>
6. <h4>6. Kua Number ${kua} (${kuaInfo?.group}) — Lucky & Unlucky Directional Matrix</h4>
7. <h4>7. Practical Vedic, Phonetic & Spatial Alignment Remedies</h4>`;

      for (const model of ["gemini-3.8-flash-lite", "gemini-3.0-flash"]) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 9000);

          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
            {
              method: "POST",
              signal: controller.signal,
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { maxOutputTokens: 2800 },
              }),
            }
          );
          clearTimeout(timer);

          const data = await response.json();
          if (response.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
            return new Response(
              JSON.stringify({ reportHtml: data.candidates[0].content.parts[0].text }),
              { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
            );
          }
        } catch (_) {}
      }
    }

    // Zero-failure deterministic deep synthesis engine when free API quota/traffic spikes
    const reportHtml = buildDeepBlueprint(body);
    return new Response(JSON.stringify({ reportHtml }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
}

function buildDeepBlueprint(d) {
  const traits = {
    1: { planet: "Sun (Surya)", gift: "leadership, originality, and decisive self-reliance", lesson: "asserting independent authority without waiting for external validation", dir: "East", color: "Saffron, Gold & Cream", day: "Sunday" },
    2: { planet: "Moon (Chandra)", gift: "diplomacy, emotional intelligence, and intuitive timing", lesson: "developing patience, tact, and cooperative sensitivity", dir: "North-West", color: "Pearl White & Pastel Blue", day: "Monday" },
    3: { planet: "Jupiter (Guru)", gift: "wisdom, teaching, creative expression, and optimistic expansion", lesson: "channeling scattered ideas into structured creative communication", dir: "North-East", color: "Turmeric Yellow & Gold", day: "Thursday" },
    4: { planet: "Rahu (North Node)", gift: "systems thinking, unconventional insight, and technical mastery", lesson: "building steady discipline, follow-through, and grounded routines", dir: "South-West", color: "Slate Blue & Earthy Beige", day: "Saturday" },
    5: { planet: "Mercury (Budha)", gift: "adaptability, persuasive communication, and commercial agility", lesson: "embracing constructive change without restlessness or over-commitment", dir: "North", color: "Emerald Green & Teal", day: "Wednesday" },
    6: { planet: "Venus (Shukra)", gift: "aesthetic harmony, nurturing responsibility, and magnetic trust", lesson: "balancing domestic or client duty with healthy personal boundaries", dir: "South-East", color: "Off-White & Soft Teal", day: "Friday" },
    7: { planet: "Ketu (South Node)", gift: "deep research, spiritual discernment, and analytical precision", lesson: "trusting inner intuition while staying connected to practical realities", dir: "North-East", color: "Smoky White & Sage", day: "Monday" },
    8: { planet: "Saturn (Shani)", gift: "enduring authority, strategic resilience, and executive organization", lesson: "mastering ethical power, financial discipline, and long-term patience", dir: "West", color: "Deep Teal & Indigo", day: "Saturday" },
    9: { planet: "Mars (Mangal)", gift: "courageous execution, humanitarian vision, and protective drive", lesson: "releasing old resentments and directing energy into purposeful action", dir: "South", color: "Coral & Terracotta", day: "Tuesday" },
    11: { planet: "Master Moon / Uranus", gift: "heightened intuition, visionary inspiration, and spiritual insight", lesson: "grounding high nervous sensitivity into calm daily execution", dir: "North-East", color: "Silver & Ivory", day: "Monday" },
    22: { planet: "Master Rahu / Saturn", gift: "large-scale architectural vision and practical manifestation", lesson: "turning ambitious blueprints into step-by-step reality", dir: "South-West", color: "Royal Blue & Cream", day: "Saturday" },
    33: { planet: "Master Jupiter / Venus", gift: "compassionate mentorship and uplifting creative service", lesson: "serving others without self-neglect", dir: "North-East", color: "Saffron & Pearl", day: "Thursday" }
  };

  const debtMeanings = {
    13: "<strong>13/4 (Karmic Debt of Focus & Effort):</strong> Indicates past tendencies toward shortcuts or impatience; success unlocks through disciplined, methodical work without skipping steps.",
    14: "<strong>14/5 (Karmic Debt of Temperance & Freedom):</strong> Warns against impulsive shifts or sensory overindulgence; stability comes through moderation and honoring commitments.",
    16: "<strong>16/7 (Karmic Debt of Ego & Renewal):</strong> Brings sudden course-corrections whenever pride overrides humility; breakthroughs follow deep self-reflection and authentic wisdom.",
    19: "<strong>19/1 (Karmic Debt of Shared Power):</strong> Calls for leading with interdependence rather than solo stubbornness—accepting counsel multiplies your authority."
  };

  const m = traits[d.mulank] || traits[1];
  const b = traits[d.bhagyank] || traits[1];
  const s = traits[d.soulUrge] || traits[1];
  const p = traits[d.personality] || traits[1];
  const mat = traits[d.maturity] || traits[1];
  const c = traits[d.chaldeanTotal] || traits[1];

  const sortedPlanes = Object.entries(d.planes || {}).sort((a, b) => b[1] - a[1]);
  const topPlane = sortedPlanes[0] || ["Mental", 0];
  const weakPlane = sortedPlanes[sortedPlanes.length - 1] || ["Intuitive", 0];

  const debtHtml = d.karmicDebts?.length
    ? `<ul>${d.karmicDebts.map(item => {
        const num = parseInt(item, 10);
        return `<li>${debtMeanings[num] || item}</li>`;
      }).join("")}</ul>`
    : `<p><strong>No Primary Karmic Debt Numbers (13, 14, 16, 19):</strong> Your core birth and name totals carry no heavy karmic baggage, giving you a cleaner runway to build momentum through current-life choices.</p>`;

  const lessonHtml = d.karmicLessons?.length
    ? `<ul>${d.karmicLessons.map(n => `<li><strong>Missing Number ${n} (${traits[n].planet}):</strong> Subconsciously, you may initially hesitate around ${traits[n].lesson}. Life repeatedly places you in situations that build this exact muscle.</li>`).join("")}</ul>`
    : `<p><strong>Complete 1–9 Spectrum:</strong> Every number from 1 to 9 appears in your birth name, giving you versatile adaptability across all nine planetary archetypes.</p>`;

  return `
    <h4>1. Core Planetary Blueprint (Mulank ${d.mulank}, Bhagyank ${d.bhagyank} & Maturity ${d.maturity})</h4>
    <p>Your <strong>Mulank ${d.mulank} (${m.planet})</strong> governs your instinctive personality—gifting you with ${m.gift}. Your <strong>Bhagyank ${d.bhagyank} (${b.planet})</strong> shapes your overarching life path toward ${b.gift}.</p>
    <p>As you move past age 35–40, your <strong>Maturity Number ${d.maturity} (${mat.planet})</strong> activates as a stabilizing second wind, integrating your early experiences into ${mat.gift}.</p>

    <h4>2. Inner Soul Urge (${d.soulUrge}) vs. Outer Personality (${d.personality}) & Chaldean Vibration (${d.chaldeanCompound} → ${d.chaldeanTotal})</h4>
    <p>Beneath the surface, your <strong>Soul Urge ${d.soulUrge} (${s.planet})</strong> reveals what truly fulfills your heart: ${s.gift}. Outwardly, your <strong>Personality Number ${d.personality} (${p.planet})</strong> projects ${p.gift} when people first meet you.</p>
    <p>In Chaldean numerology, your name vibrates at compound <strong>${d.chaldeanCompound} → ${d.chaldeanTotal} (${c.planet})</strong> with an alignment score of <strong>${d.alignmentScore}%</strong>, linking your public reputation directly to ${c.gift}.</p>

    <h4>3. Subconscious Blocks: Karmic Debt & Karmic Lessons</h4>
    ${debtHtml}
    ${lessonHtml}

    <h4>4. Life Phases: Four Pinnacles & Challenges Roadmap</h4>
    <ul>
      ${(d.pinnacles || []).map(row => {
        const pinTrait = traits[row.p] || traits[1];
        const chTrait = row.c === 0 ? { lesson: "integrating all planetary lessons with balanced self-mastery" } : (traits[row.c] || traits[1]);
        return `<li><strong>${row.cycle} (${row.span}):</strong> Pinnacle <strong>${row.p}</strong> opens opportunities in ${pinTrait.gift}, while Challenge <strong>${row.c}</strong> asks you to master ${chTrait.lesson}.</li>`;
      }).join("")}
    </ul>

    <h4>5. Planes of Expression (Physical, Mental, Emotional & Intuitive Wiring)</h4>
    <p>Your strongest channel is the <strong>${topPlane[0]} Plane (${topPlane[1]} letters)</strong>, meaning you naturally process decisions and solve problems through ${topPlane[0].toLowerCase()} perception first. Your lightest channel is the <strong>${weakPlane[0]} Plane (${weakPlane[1]} letters)</strong>—consciously pausing to honor ${weakPlane[0].toLowerCase()} cues prevents blind spots under pressure.</p>

    <h4>6. Kua Number ${d.kua} (${d.kuaInfo?.group}) — Lucky & Unlucky Directional Matrix</h4>
    <p>Born in ${d.dob?.slice(0, 4)} (${d.gender}), your personal Astro-Vastu <strong>Kua Number is ${d.kua}</strong>, placing you in the <strong>${d.kuaInfo?.group}</strong> under the <strong>${d.kuaInfo?.element}</strong> element.</p>
    <ul>
      <li><strong>4 Favorable Directions (Sheng Qi to Fu Wei):</strong> ${d.kuaInfo?.lucky}. Face your <strong>Sheng Qi</strong> direction while working or negotiating, and keep your bed headboard aligned with your <strong>Tian Yi</strong> or <strong>Yan Nian</strong> direction.</li>
      <li><strong>4 Unfavorable Directions (Ho Hai to Jue Ming):</strong> ${d.kuaInfo?.unlucky}. Avoid facing these directions at your work desk or placing heavy clutter in your Jue Ming sector.</li>
    </ul>

    <h4>7. Practical Vedic, Phonetic & Spatial Alignment Remedies</h4>
    <ul>
      <li><strong>Planetary & Color Alignment:</strong> Favor <strong>${m.color}</strong> and <strong>${b.color}</strong> on important days (<strong>${m.day}</strong> and <strong>${b.day}</strong>).</li>
      <li><strong>Kua Desk & Sleep Orientation:</strong> Align your primary study/work chair so you face your Kua ${d.kua} Sheng Qi wealth direction, keeping the zone behind your back solid and uncluttered.</li>
      <li><strong>Subconscious Karmic Balance:</strong> Dedicate 5 minutes each morning to slow breathing and clear intention-setting around your missing Karmic Lesson numbers to dissolve subconscious hesitation.</li>
    </ul>
  `;
}

export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
      }
