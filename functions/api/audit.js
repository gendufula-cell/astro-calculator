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
      hiddenPassions, subconsciousSelf,
      karmicDebts, karmicLessons, pinnacles, planes,
      kua, kuaInfo, forecast12, alignmentScore
    } = body;

    const apiKey = context.env.GEMINI_API_KEY;

    if (apiKey) {
      const prompt = `You are a senior Vedic Numerologist, Pythagorean Master Numerologist, and Classical Astro-Vastu & Feng Shui Kua Specialist with 20+ years of experience. Write an authoritative, deeply insightful, 100% free Master Numerology Dossier for this user. Do NOT pitch any paid services, products, or external links.

User Profile:
- Name: ${name} (${gender}), DOB: ${dob}
- Mulank (Psychic): ${mulank}, Bhagyank (Destiny): ${bhagyank}
- Chaldean Name: ${chaldeanCompound} -> ${chaldeanTotal} | Pythagorean Expression: ${pythagoreanTotal}
- Soul Urge: ${soulUrge} | Personality: ${personality} | Maturity: ${maturity}
- Hidden Passion: ${hiddenPassions?.join(", ")} | Subconscious Self: ${subconsciousSelf}/9
- Name Alignment Score: ${alignmentScore}%
- Karmic Debt: ${karmicDebts?.length ? karmicDebts.join(", ") : "None"}
- Karmic Lessons: ${karmicLessons?.length ? karmicLessons.join(", ") : "None"}
- 4 Pinnacles & Challenges: ${JSON.stringify(pinnacles)}
- Planes of Expression: Physical=${planes?.Physical}, Mental=${planes?.Mental}, Emotional=${planes?.Emotional}, Intuitive=${planes?.Intuitive}
- Kua Number: ${kua} (${kuaInfo?.group}, Element: ${kuaInfo?.element}) | Lucky: ${kuaInfo?.lucky} | Unlucky: ${kuaInfo?.unlucky}
- Next 12 Months Personal Year & Month Sequence: ${JSON.stringify(forecast12)}

Format strictly in clean HTML using <h4>, <p>, and <ul><li> tags (no markdown, no \`\`\`html fences) with these exact 10 sections:
1. <h4>1. Core Planetary Blueprint (Mulank ${mulank}, Bhagyank ${bhagyank} & Maturity ${maturity})</h4>
2. <h4>2. Inner Soul Urge (${soulUrge}) vs. Outer Personality (${personality}), Hidden Passion & Chaldean Vibration (${chaldeanCompound} → ${chaldeanTotal})</h4>
3. <h4>3. Marriage, Love & Relationship Compatibility</h4> — Analyze romantic temperament, emotional needs, compatible partner numbers, and marriage harmony dynamics.
4. <h4>4. Career Authority, Business & Wealth Trajectory</h4> — Analyze leadership style, ideal professions, money habits, and wealth-building leverage.
5. <h4>5. Health Constitution & Planetary Vital Spots</h4> — Highlight physical/nervous system areas ruled by Mulank ${mulank} and Bhagyank ${bhagyank} plus preventive lifestyle care.
6. <h4>6. Subconscious Blocks: Karmic Debt & Karmic Lessons</h4>
7. <h4>7. Life Phases: Four Pinnacles & Challenges Roadmap</h4>
8. <h4>8. Planes of Expression (Physical, Mental, Emotional & Intuitive Wiring)</h4>
9. <h4>9. Kua Number ${kua} (${kuaInfo?.group}) — Lucky & Unlucky Directional Matrix</h4>
10. <h4>10. Current Personal Year & Next 12-Month Strategic Forecast</h4> — Give a deep interpretation of their active Personal Year cycle, upcoming calendar-year shift, and peak action months vs. consolidation months over the next 12 months.`;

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
                generationConfig: { maxOutputTokens: 3400 },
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

    // Zero-failure comprehensive deterministic dossier when free API quota/traffic spikes
    const reportHtml = buildMasterDossier(body);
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

function buildMasterDossier(d) {
  const traits = {
    1: {
      planet: "Sun (Surya)",
      gift: "leadership, originality, and decisive self-reliance",
      lesson: "asserting independent authority without waiting for external validation",
      love: "loyal, protective, and deeply committed when respected as an equal partner, though allergic to clinginess or micromanagement",
      compat: "1, 2, 3, 5, and 9",
      career: "executive leadership, independent consulting, media/brand ownership, and pioneering ventures",
      money: "strong self-made earning capacity; wealth grows fastest through ownership, intellectual property, and decisive investments rather than passive salaried tracks",
      health: "heart circulation, blood pressure, eyesight, and upper-spine tension when overworking without midday rest",
      dir: "East", color: "Saffron, Gold & Cream", day: "Sunday"
    },
    2: {
      planet: "Moon (Chandra)",
      gift: "diplomacy, emotional intelligence, and intuitive timing",
      lesson: "developing patience, tact, and emotional boundaries",
      love: "affectionate, attentive, and deeply romantic; thrives with a calm, emotionally reassuring partner who avoids harsh confrontation",
      compat: "1, 2, 3, and 5",
      career: "advisory work, public relations, counseling, design, hospitality, and collaborative partnerships",
      money: "steady accumulation through trusted partnerships and recurring client relationships; avoid emotional or rumor-driven financial moves",
      health: "fluid retention, digestion, sleep rhythm, and nervous sensitivity to household stress",
      dir: "North-West", color: "Pearl White & Pastel Blue", day: "Monday"
    },
    3: {
      planet: "Jupiter (Guru)",
      gift: "wisdom, teaching, creative expression, and optimistic expansion",
      lesson: "channeling scattered ideas into structured creative communication",
      love: "warm, expressive, and values intellectual companionship, shared values, and mutual growth in marriage",
      compat: "1, 2, 3, 5, and 9",
      career: "teaching, strategy, media management, law, finance, spiritual sciences, and advisory leadership",
      money: "generous earning potential through knowledge, speaking, publishing, and ethical wealth expansion; watch impulsive generosity",
      health: "liver metabolism, throat/vocal cords, weight fluctuations, and blood-sugar balance",
      dir: "North-East", color: "Turmeric Yellow & Gold", day: "Thursday"
    },
    4: {
      planet: "Rahu (North Node)",
      gift: "systems thinking, unconventional insight, and technical mastery",
      lesson: "building steady discipline, follow-through, and grounded routines",
      love: "steadfast and fiercely dependable once trust is built, though cautious about opening up emotionally at first",
      compat: "1, 5, 6, 7, and 8",
      career: "technology, digital architecture, engineering, research, analytics, and reform-driven enterprises",
      money: "builds lasting assets step-by-step through technical expertise and structured systems; avoid high-risk overnight speculation",
      health: "nervous exhaustion, lower-back stiffness, irregular meal timing, and overthinking at night",
      dir: "South-West", color: "Slate Blue & Earthy Beige", day: "Saturday"
    },
    5: {
      planet: "Mercury (Budha)",
      gift: "adaptability, persuasive communication, and commercial agility",
      lesson: "embracing constructive change without restlessness or over-commitment",
      love: "playful, curious, and communicative; marriage flourishes when both partners preserve space for travel, conversation, and fresh experiences",
      compat: "1, 2, 3, 5, and 6",
      career: "digital media, commerce, communications, marketing, writing, and multi-stream entrepreneurship",
      money: "quick commercial instincts and multiple income streams; automate savings so liquid cash is not scattered across too many experiments",
      health: "nervous system, respiratory/sinus sensitivity, skin, and mental burnout from screen overload",
      dir: "North", color: "Emerald Green & Teal", day: "Wednesday"
    },
    6: {
      planet: "Venus (Shukra)",
      gift: "aesthetic harmony, nurturing responsibility, and magnetic trust",
      lesson: "balancing domestic or client duty with healthy personal boundaries",
      love: "devoted, family-centered, and deeply invested in domestic peace, beauty, and long-term marital loyalty",
      compat: "4, 5, 6, 7, and 8",
      career: "design, luxury, media production, hospitality, counseling, and client-facing brand leadership",
      money: "attracts comfort, real estate, and relationship-driven prosperity; guard against overspending on family obligations or lifestyle upgrades",
      health: "kidneys, lower abdomen, throat, hormonal balance, and sugar/rich-food sensitivity",
      dir: "South-East", color: "Off-White & Soft Teal", day: "Friday"
    },
    7: {
      planet: "Ketu (South Node)",
      gift: "deep research, spiritual discernment, and analytical precision",
      lesson: "trusting inner intuition while staying connected to practical realities",
      love: "selective, soulful, and private; needs a spiritually mature partner who respects quiet solitude alongside deep conversation",
      compat: "2, 4, 6, and 7",
      career: "Vedic sciences, data research, writing, healing, audit/investigation, and niche specialist consulting",
      money: "wealth arrives through specialized mastery, intellectual authority, and timely intuition rather than crowd-following",
      health: "lymphatic circulation, foot/joint sensitivity, allergies, and psychosomatic stress when isolated",
      dir: "North-East", color: "Smoky White & Sage", day: "Monday"
    },
    8: {
      planet: "Saturn (Shani)",
      gift: "enduring authority, strategic resilience, and executive organization",
      lesson: "mastering ethical power, financial discipline, and long-term patience",
      love: "serious, protective, and action-oriented in love—shows devotion through stability and provision rather than constant verbal display",
      compat: "4, 5, 6, and 8",
      career: "operations, law, real estate, infrastructure, institutional management, and long-term wealth creation",
      money: "strongest wealth potential in the second half of life through real estate, compounding equity, and disciplined governance",
      health: "knees, joints, teeth/bones, digestion sluggishness, and chronic stiffness from carrying heavy responsibility",
      dir: "West", color: "Deep Teal & Indigo", day: "Saturday"
    },
    9: {
      planet: "Mars (Mangal)",
      gift: "courageous execution, humanitarian vision, and protective drive",
      lesson: "releasing old resentments and directing energy into purposeful action",
      love: "passionate, candid, and fiercely loyal; marriage thrives when direct honesty is paired with patience during heated moments",
      compat: "1, 2, 3, 6, and 9",
      career: "project execution, leadership, technical operations, defense/security, sports, and mission-led ventures",
      money: "strong earning bursts through decisive action and leadership; avoid impulsive lending or emotionally charged financial decisions",
      health: "blood pressure, inflammation, fever/acidity, and muscular strain from pushing physical limits",
      dir: "South", color: "Coral & Terracotta", day: "Tuesday"
    },
    11: {
      planet: "Master Moon / Uranus",
      gift: "heightened intuition, visionary inspiration, and spiritual insight",
      lesson: "grounding high nervous sensitivity into calm daily execution",
      love: "deeply empathetic and idealistic in relationships; thrives with a grounded, steady partner",
      compat: "2, 4, 6, and 8",
      career: "spiritual teaching, media broadcasting, counseling, innovation, and inspirational leadership",
      money: "prosperity flows when visionary ideas are anchored to structured business systems",
      health: "nervous tension, adrenal fatigue, and sleep sensitivity",
      dir: "North-East", color: "Silver & Ivory", day: "Monday"
    },
    22: {
      planet: "Master Rahu / Saturn",
      gift: "large-scale architectural vision and practical manifestation",
      lesson: "turning ambitious blueprints into step-by-step reality",
      love: "builds enduring, purposeful family foundations with partners who share long-term vision",
      compat: "4, 6, 7, and 8",
      career: "institution building, large-scale digital platforms, architecture, and enterprise leadership",
      money: "high capacity for building lasting systems, property, and multi-year compounding wealth",
      health: "lower back, nervous exhaustion, and stress from heavy workload",
      dir: "South-West", color: "Royal Blue & Cream", day: "Saturday"
    },
    33: {
      planet: "Master Jupiter / Venus",
      gift: "compassionate mentorship and uplifting creative service",
      lesson: "serving others without self-neglect",
      love: "warm, nurturing, and deeply devoted to family harmony and emotional healing",
      compat: "3, 6, and 9",
      career: "mentorship, healing arts, education, creative media, and community leadership",
      money: "abundance follows trusted service and creative generosity",
      health: "throat, heart, and metabolic balance",
      dir: "North-East", color: "Saffron & Pearl", day: "Thursday"
    }
  };

  const debtMeanings = {
    13: "<strong>13/4 (Karmic Debt of Focus & Effort):</strong> Indicates past tendencies toward shortcuts or impatience; lasting success unlocks through disciplined, methodical work without skipping steps.",
    14: "<strong>14/5 (Karmic Debt of Temperance & Freedom):</strong> Warns against impulsive shifts or over-commitment; stability comes through moderation and honoring promises.",
    16: "<strong>16/7 (Karmic Debt of Ego & Renewal):</strong> Brings sudden course-corrections whenever pride overrides humility; breakthroughs follow deep self-reflection.",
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

  const fList = d.forecast12 || [];
  const currYear = fList[0]?.py || 1;
  const nextYearEntry = fList.find(x => x.py !== currYear);
  const peakMonths = fList.filter(x => [1, 3, 5, 8].includes(x.pm)).map(x => `${x.label} (PM ${x.pm})`).join(", ");
  const reviewMonths = fList.filter(x => [4, 7, 9].includes(x.pm)).map(x => `${x.label} (PM ${x.pm})`).join(", ");

  const debtHtml = d.karmicDebts?.length
    ? `<ul>${d.karmicDebts.map(item => `<li>${debtMeanings[parseInt(item, 10)] || item}</li>`).join("")}</ul>`
    : `<p><strong>No Primary Karmic Debt Numbers (13, 14, 16, 19):</strong> Your core birth and name totals carry no heavy karmic baggage, giving you a cleaner runway to build momentum through current-life choices.</p>`;

  const lessonHtml = d.karmicLessons?.length
    ? `<ul>${d.karmicLessons.map(n => `<li><strong>Missing Number ${n} (${traits[n].planet}):</strong> Subconsciously, you may initially hesitate around ${traits[n].lesson}. Life repeatedly places you in situations that build this exact muscle.</li>`).join("")}</ul>`
    : `<p><strong>Complete 1–9 Spectrum:</strong> Every number from 1 to 9 appears in your birth name, giving you versatile adaptability across all nine planetary archetypes.</p>`;

  return `
    <h4>1. Core Planetary Blueprint (Mulank ${d.mulank}, Bhagyank ${d.bhagyank} & Maturity ${d.maturity})</h4>
    <p>Your <strong>Mulank ${d.mulank} (${m.planet})</strong> governs your instinctive temperament—gifting you with ${m.gift}. Your <strong>Bhagyank ${d.bhagyank} (${b.planet})</strong> shapes your overarching life path toward ${b.gift}.</p>
    <p>As you move into full life maturity, your <strong>Maturity Number ${d.maturity} (${mat.planet})</strong> activates as a stabilizing second wind, integrating your earlier lessons into ${mat.gift}.</p>

    <h4>2. Inner Soul Urge (${d.soulUrge}) vs. Outer Personality (${d.personality}), Hidden Passion & Chaldean Vibration (${d.chaldeanCompound} → ${d.chaldeanTotal})</h4>
    <p>Beneath the surface, your <strong>Soul Urge ${d.soulUrge} (${s.planet})</strong> reveals what truly fulfills your heart: ${s.gift}. Outwardly, your <strong>Personality Number ${d.personality} (${p.planet})</strong> projects ${p.gift} when people first meet you.</p>
    <p>Your <strong>Hidden Passion Number (${(d.hiddenPassions || []).join(", ")})</strong> highlights your strongest recurring natural talent, while a <strong>Subconscious Self score of ${d.subconsciousSelf}/9</strong> measures how composedly you handle sudden disruptions. In Chaldean numerology, your name vibrates at <strong>${d.chaldeanCompound} → ${d.chaldeanTotal} (${c.planet})</strong> with a <strong>${d.alignmentScore}%</strong> alignment score.</p>

    <h4>3. Marriage, Love & Relationship Compatibility</h4>
    <p><strong>Romantic & Marital Nature:</strong> Governed by Mulank ${d.mulank} (${m.planet}) and Soul Urge ${d.soulUrge} (${s.planet}), you are ${m.love}. In marriage and long-term partnership, emotional peace depends on clear mutual respect and unhurried communication.</p>
    <p><strong>Harmonious Partner Numbers:</strong> Your strongest natural rapport is with individuals carrying Mulank or Bhagyank <strong>${m.compat}</strong> (and secondary harmony with <strong>${b.compat}</strong>).</p>

    <h4>4. Career Authority, Business & Wealth Trajectory</h4>
    <p><strong>Career & Leadership:</strong> You thrive best in ${m.career}, especially when blended with ${b.career}. Roles that reward independent judgment, advisory authority, and specialized expertise bring your highest recognition.</p>
    <p><strong>Money & Asset Building:</strong> ${m.money} Pairing this with Bhagyank ${d.bhagyank}'s discipline (${b.money.toLowerCase()}) ensures steady long-term financial security.</p>

    <h4>5. Health Constitution & Planetary Vital Spots</h4>
    <p><strong>Primary Constitutional Focus:</strong> Under ${m.planet} (Mulank ${d.mulank}), pay consistent preventive attention to ${m.health}. Under ${b.planet} (Bhagyank ${d.bhagyank}), also guard against ${b.health}.</p>
    <p><strong>Daily Vitality Anchor:</strong> Regular meal timing, hydration before screen work, and evening wind-down routines directly protect your nervous and metabolic balance.</p>

    <h4>6. Subconscious Blocks: Karmic Debt & Karmic Lessons</h4>
    ${debtHtml}
    ${lessonHtml}

    <h4>7. Life Phases: Four Pinnacles & Challenges Roadmap</h4>
    <ul>
      ${(d.pinnacles || []).map(row => {
        const pinTrait = traits[row.p] || traits[1];
        const chTrait = row.c === 0 ? { lesson: "integrating all planetary lessons with balanced self-mastery" } : (traits[row.c] || traits[1]);
        return `<li><strong>${row.cycle} (${row.span}):</strong> Pinnacle <strong>${row.p}</strong> opens opportunities in ${pinTrait.gift}, while Challenge <strong>${row.c}</strong> asks you to master ${chTrait.lesson}.</li>`;
      }).join("")}
    </ul>

    <h4>8. Planes of Expression (Physical, Mental, Emotional & Intuitive Wiring)</h4>
    <p>Your dominant channel is the <strong>${topPlane[0]} Plane (${topPlane[1]} letters)</strong>, meaning you naturally process decisions and solve problems through ${topPlane[0].toLowerCase()} perception first. Your lightest channel is the <strong>${weakPlane[0]} Plane (${weakPlane[1]} letters)</strong>—consciously honoring ${weakPlane[0].toLowerCase()} cues prevents blind spots under pressure.</p>

    <h4>9. Kua Number ${d.kua} (${d.kuaInfo?.group}) — Lucky & Unlucky Directional Matrix</h4>
    <p>Born in ${d.dob?.slice(0, 4)} (${d.gender}), your Astro-Vastu <strong>Kua Number is ${d.kua}</strong>, placing you in the <strong>${d.kuaInfo?.group}</strong> under the <strong>${d.kuaInfo?.element}</strong> element.</p>
    <ul>
      <li><strong>4 Favorable Directions (Sheng Qi to Fu Wei):</strong> ${d.kuaInfo?.lucky}. Face your <strong>Sheng Qi</strong> direction while working or signing agreements, and orient your bed headboard toward your <strong>Tian Yi</strong> or <strong>Yan Nian</strong> direction.</li>
      <li><strong>4 Unfavorable Directions (Ho Hai to Jue Ming):</strong> ${d.kuaInfo?.unlucky}. Avoid facing these directions at your primary desk or placing heavy clutter in your Jue Ming sector.</li>
    </ul>

    <h4>10. Current Personal Year & Next 12-Month Strategic Forecast</h4>
    <p>You are currently moving through <strong>Personal Year ${currYear} (${(traits[currYear] || traits[1]).planet})</strong>${nextYearEntry ? `, transitioning into <strong>Personal Year ${nextYearEntry.py} (${(traits[nextYearEntry.py] || traits[1]).planet})</strong> starting in ${nextYearEntry.label}` : ""}.</p>
    <ul>
      <li><strong>Peak Expansion & Action Months:</strong> ${peakMonths || "Months carrying Personal Month 1, 3, 5, or 8"} — best windows for launching projects, pitching clients, financial commitments, and public visibility.</li>
      <li><strong>Consolidation, Audit & Inner Calibration Months:</strong> ${reviewMonths || "Months carrying Personal Month 4, 7, or 9"} — ideal for refining systems, health resets, research, and closing unfinished loops before your next upward cycle.</li>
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
