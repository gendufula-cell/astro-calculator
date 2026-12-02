export async function onRequestPost(context) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  try {
    const body = await context.request.json();
    const {
      name,
      dob,
      mulank,
      bhagyank,
      chaldeanTotal,
      chaldeanCompound,
      pythagoreanTotal,
      alignmentScore,
    } = body;

    const apiKey = context.env.GEMINI_API_KEY;

    // 1. Try Gemini once with an 8-second timeout (saves daily quota & avoids hang)
    if (apiKey) {
      const prompt = `You are a senior Vedic Numerologist, Astro-Vastu practitioner, and Phonetic Name Specialist with 20+ years of traditional experience. Write a deeply insightful, practical, and completely free personal Numerology & Name Alignment Report for this user. Do NOT pitch any paid services, products, WhatsApp links, or consultations—deliver pure, high-value guidance.

User Data:
- Full Name: ${name}
- Date of Birth: ${dob}
- Mulank (Psychic / Birth Number): ${mulank}
- Bhagyank (Destiny / Life Path Number): ${bhagyank}
- Chaldean Name Compound Number: ${chaldeanCompound} (Reduced to ${chaldeanTotal})
- Pythagorean Expression Number: ${pythagoreanTotal}
- Overall Name-to-Birth Alignment Score: ${alignmentScore}%

Format your response strictly in clean HTML using <h4>, <p>, and <ul><li> tags (no markdown, no \`\`\`html fences) with these exact 5 sections:
1. <h4>1. Core Planetary Blueprint (Mulank ${mulank} & Bhagyank ${bhagyank})</h4> — Explain their ruling planets, natural strengths, mental wiring, and how smoothly their inner nature (Mulank) cooperates with their life destiny (Bhagyank).
2. <h4>2. Chaldean Name Vibration & Phonetic Analysis (${chaldeanCompound} → ${chaldeanTotal})</h4> — Analyze what the Chaldean compound number ${chaldeanCompound} attracts in career, wealth, and reputation, plus how the starting sound and syllable rhythm of "${name}" interacts with their birth planets.
3. <h4>3. Career, Finance & Relationship Dynamics</h4> — Give specific, realistic observations on the work environments, decision styles, and partnerships where they thrive vs. where friction happens.
4. <h4>4. Favorable Colors, Days, Directions & Numbers</h4> — Give a crisp bullet list of their best days of the week, supportive colors, colors to avoid, favorable Vastu direction for their desk/work, and harmonious numbers.
5. <h4>5. Practical Vedic & Lifestyle Alignment Remedies</h4> — Give 3 simple, zero-cost daily habits, phonetic/mantra practices, or directional adjustments to strengthen weak planetary links.`;

      for (const model of ["gemini-3.8-flash-lite", "gemini-3.0-flash"]) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 8000);

          const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
            {
              method: "POST",
              signal: controller.signal,
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { maxOutputTokens: 2048 },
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
        } catch (_) {
          // Timeout or network hiccup: move immediately to fallback
        }
      }
    }

    // 2. Deterministic Vedic & Chaldean Report Engine (Zero-failure backup when API is busy/capped)
    const reportHtml = buildVedicReport({
      name,
      dob,
      mulank,
      bhagyank,
      chaldeanTotal,
      chaldeanCompound,
      pythagoreanTotal,
      alignmentScore,
    });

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

function buildVedicReport({ name, mulank, bhagyank, chaldeanTotal, chaldeanCompound, alignmentScore }) {
  const profiles = {
    1: {
      planet: "Sun (Surya)",
      nature: "independent, decisive, and naturally inclined toward leadership and original thinking",
      career: "executive decision-making, independent consulting, administration, and pioneering ventures where you control the direction",
      friction: "micromanagement or rigid hierarchies that restrict your autonomy",
      days: "Sunday and Monday",
      colors: "Warm Gold, Saffron, Copper, and Cream",
      avoid: "Jet Black and Dark Navy",
      direction: "East (Indra / Surya zone)",
      numbers: "1, 2, 3, 5, 9",
      remedy: "Offer water to the rising Sun facing East each morning and keep your workspace well-lit from the eastern side.",
    },
    2: {
      planet: "Moon (Chandra)",
      nature: "intuitive, diplomatic, emotionally perceptive, and gifted at reading unspoken dynamics",
      career: "advisory roles, media, public relations, healing arts, design, and collaborative partnerships",
      friction: "overthinking decisions or absorbing stress from chaotic environments",
      days: "Monday and Friday",
      colors: "Pearl White, Soft Cream, Sea Green, and Pastel Blue",
      avoid: "Bright Red and Maroon",
      direction: "North-West (Vayavya / Chandra zone)",
      numbers: "1, 2, 3, 5",
      remedy: "Drink water from a silver or clean glass vessel and keep a calm, clutter-free North-West corner in your home.",
    },
    3: {
      planet: "Jupiter (Guru)",
      nature: "wise, principled, articulate, and driven by knowledge, mentorship, and long-term expansion",
      career: "education, strategy, finance, law, spiritual sciences, media management, and advisory leadership",
      friction: "overcommitting to too many projects at once or impatience with superficial shortcuts",
      days: "Thursday and Tuesday",
      colors: "Turmeric Yellow, Sandalwood, Cream, and Soft Gold",
      avoid: "Dark Green and Charcoal Grey",
      direction: "North-East (Ishanya / Guru zone)",
      numbers: "1, 2, 3, 5, 9",
      remedy: "Apply a light sandalwood or turmeric tilak on Thursdays and dedicate 10 minutes daily to structured study or mantra recitation.",
    },
    4: {
      planet: "Rahu (North Node)",
      nature: "unconventional, analytical, observant, and capable of spotting patterns others overlook",
      career: "technology, digital platforms, research, investigative work, engineering, and disruptive enterprises",
      friction: "sudden changes of plan, restlessness, or skepticism toward traditional routines",
      days: "Saturday and Wednesday",
      colors: "Electric Blue, Slate Grey, Khaki, and Earthy Beige",
      avoid: "Bright Red and Orange",
      direction: "South-West (Nairutya zone)",
      numbers: "1, 5, 6, 7, 8",
      remedy: "Maintain a fixed daily morning anchor routine and keep your South-West zone grounded, heavy, and well-organized.",
    },
    5: {
      planet: "Mercury (Budha)",
      nature: "agile, persuasive, quick-witted, and naturally skilled in communication, trade, and adaptability",
      career: "digital media, communications, commerce, writing, analytics, and multi-channel ventures",
      friction: "mental scatter when juggling too many ideas without a clear execution checklist",
      days: "Wednesday and Friday",
      colors: "Emerald Green, Mint, Soft Teal, and Ivory",
      avoid: "Heavy Crimson",
      direction: "North (Kubera / Budha zone)",
      numbers: "1, 2, 3, 5, 6",
      remedy: "Keep a healthy green plant on the North side of your desk and recite 'Om Bum Budhaya Namah' 11 times before major presentations.",
    },
    6: {
      planet: "Venus (Shukra)",
      nature: "harmonious, aesthetically refined, persuasive, and magnetic in social and creative circles",
      career: "brand building, design, hospitality, luxury, media production, and client-facing leadership",
      friction: "over-extending yourself to keep peace or overspending on comfort and presentation",
      days: "Friday and Wednesday",
      colors: "Off-White, Pastel Pink, Teal, and Light Blue",
      avoid: "Mustard Yellow",
      direction: "South-East (Agneya / Shukra zone)",
      numbers: "4, 5, 6, 7, 8",
      remedy: "Keep the South-East area of your home bright and fragrant, and wear clean, light-toned attire on Fridays.",
    },
    7: {
      planet: "Ketu (South Node)",
      nature: "introspective, spiritual, research-oriented, and drawn toward hidden truths and mastery",
      career: "Vedic sciences, data analysis, writing, healing, niche consulting, and deep specialized research",
      friction: "feeling misunderstood in purely materialistic environments or isolating yourself too long",
      days: "Sunday and Monday",
      colors: "Smoky White, Light Yellow, Earthy Taupe, and Sage",
      avoid: "Jet Black",
      direction: "North-East (Moksha / Ketu alignment)",
      numbers: "2, 4, 6, 7",
      remedy: "Spend quiet time in meditation or journaling each morning and feed stray dogs or birds regularly.",
    },
    8: {
      planet: "Saturn (Shani)",
      nature: "disciplined, resilient, justice-minded, and built for enduring authority through steady effort",
      career: "operations, law, real estate, infrastructure, long-term wealth management, and institutional leadership",
      friction: "delayed initial recognition or carrying excessive responsibility for everyone around you",
      days: "Saturday and Friday",
      colors: "Deep Teal, Indigo, Dark Grey, and Soft Cream",
      avoid: "Fiery Red",
      direction: "West (Varuna / Shani zone)",
      numbers: "4, 5, 6, 8",
      remedy: "Practice consistent time discipline, avoid clutter in the West direction, and light a sesame-oil lamp on Saturday evenings.",
    },
    9: {
      planet: "Mars (Mangal)",
      nature: "courageous, energetic, protective, and decisive when championing a clear mission",
      career: "project execution, leadership, technical operations, sports, security, and high-energy entrepreneurship",
      friction: "impulsive speech under pressure or frustration with slow-moving colleagues",
      days: "Tuesday and Thursday",
      colors: "Coral, Terracotta, Warm Cream, and Saffron",
      avoid: "Pale Green",
      direction: "South (Yama / Mangal zone)",
      numbers: "1, 2, 3, 6, 9",
      remedy: "Channel physical energy through brisk morning exercise and keep your South zone clean and well-balanced.",
    },
  };

  const m = profiles[mulank] || profiles[1];
  const b = profiles[bhagyank] || profiles[1];
  const c = profiles[chaldeanTotal] || profiles[1];
  const firstLetter = (name.trim()[0] || "A").toUpperCase();
  const harmonyNote =
    alignmentScore >= 85
      ? "creates a highly supportive resonance where your public name actively amplifies your birth strengths"
      : alignmentScore >= 72
      ? "maintains a workable balance, though subtle phonetic or directional adjustments can unlock smoother momentum"
      : "introduces mild planetary friction between how the world perceives your name and your core birth wiring, making directional and mantra alignment especially helpful";

  return `
    <h4>1. Core Planetary Blueprint (Mulank ${mulank} & Bhagyank ${bhagyank})</h4>
    <p>Your Mulank <strong>${mulank}</strong> is governed by <strong>${m.planet}</strong>, shaping an inner temperament that is ${m.nature}. Meanwhile, your Bhagyank <strong>${bhagyank}</strong> is ruled by <strong>${b.planet}</strong>, steering your broader life trajectory toward environments that are ${b.nature}.</p>
    <p>Together, these two numbers create a ${mulank === bhagyank ? "doubly concentrated" : "complementary"} planetary signature: your daily instincts (${m.planet}) and long-term destiny (${b.planet}) work best when you anchor major decisions in clarity rather than haste.</p>

    <h4>2. Chaldean Name Vibration & Phonetic Analysis (${chaldeanCompound} → ${chaldeanTotal})</h4>
    <p>In the ancient Chaldean system, your full name sums to the compound vibration <strong>${chaldeanCompound}</strong>, reducing to root number <strong>${chaldeanTotal} (${c.planet})</strong>. With an overall Name-to-Birth Alignment Score of <strong>${alignmentScore}%</strong>, your name ${harmonyNote}.</p>
    <p>Phonetically, opening your name with the sound of <strong>"${firstLetter}"</strong> projects an immediate ${c.planet} frequency in introductions, signatures, and digital handles—reinforcing authority when paired with clear, unhurried articulation.</p>

    <h4>3. Career, Finance & Relationship Dynamics</h4>
    <p><strong>Professional & Financial Flow:</strong> You perform at your peak in ${m.career}, particularly when combined with ${b.career}. Financial growth tends to be strongest through reputation, repeat trust, and specialized expertise rather than speculative shortcuts. Watch out for ${m.friction}.</p>
    <p><strong>Relationships & Partnerships:</strong> In personal and business alliances, you value loyalty, clear roles, and mutual respect. Friction usually arises only when ${b.friction}, so open communication keeps partnerships steady.</p>

    <h4>4. Favorable Colors, Days, Directions & Numbers</h4>
    <ul>
      <li><strong>Most Supportive Days:</strong> ${m.days} (and ${b.days} for long-term commitments)</li>
      <li><strong>Favorable Colors:</strong> ${m.colors}</li>
      <li><strong>Colors to Minimize:</strong> ${m.avoid} during high-stakes meetings</li>
      <li><strong>Auspicious Vastu Desk Direction:</strong> ${m.direction}</li>
      <li><strong>Harmonious Numbers:</strong> ${m.numbers}</li>
    </ul>

    <h4>5. Practical Vedic & Lifestyle Alignment Remedies</h4>
    <ul>
      <li><strong>Primary Mulank Alignment:</strong> ${m.remedy}</li>
      <li><strong>Destiny (Bhagyank) Strengthening:</strong> ${b.remedy}</li>
      <li><strong>Name & Signature Practice:</strong> Sign your full name cleanly with an upward slant and pause for three calm breaths before important calls or negotiations to harmonize your ${c.planet} name vibration.</li>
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
