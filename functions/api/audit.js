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
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "API key not configured in Cloudflare Settings." }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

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

    // Starts with high-quota models first so your 20/day limit on 3.8-flash doesn't block visitors
    const models = ["gemini-3.8-flash-lite", "gemini-3.0-flash", "gemini-3.8-flash"];
    let reportHtml = null;
    let lastError = "Daily free quota reached across models.";

    for (const model of models) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 2048 },
          }),
        }
      );

      const data = await response.json();
      if (response.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
        reportHtml = data.candidates[0].content.parts[0].text;
        break;
      }
      lastError = data.error?.message || lastError;
    }

    if (!reportHtml) {
      return new Response(
        JSON.stringify({ error: lastError }),
        { status: 429, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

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

export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
