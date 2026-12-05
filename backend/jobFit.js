// jobFit.js
// AI "Job Fit Check": compares a job description with the user's resume text
// using the Claude API, then double-checks the AI's answer with plain code
// so wrong or made-up results get caught before they reach the user.

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const MODEL = process.env.ANTHROPIC_MODEL || "claude-haiku-5-5";
const MAX_INPUT_CHARS = 15000;

// Phrases that usually mean "this job won't work on OPT / needs citizenship".
// This check runs WITHOUT the AI, so it's a second opinion we can trust.
const RED_FLAG_RULES = [
  { key: "sponsor", flag: "No visa sponsorship", pattern: /without (visa |employment )?sponsorship|no (visa )?sponsorship|unable to (provide|offer) (employment )?(visa )?sponsorship|not eligible for (employment-based )?visa sponsorship/i },
  { key: "citizen", flag: "US citizenship required", pattern: /u\.?s\.? citizen(ship)? (is )?required|must be a u\.?s\.? citizen/i },
  { key: "clearance", flag: "Security clearance required", pattern: /security clearance|secret clearance|ts\/sci|public trust/i },
  { key: "export", flag: "Export control (ITAR/EAR)", pattern: /\bitar\b|export administration regulations|export control/i },
];

function buildPrompt(jobDescription, resumeText) {
  return `You are helping a job seeker decide if a job is a good fit.

Compare the JOB DESCRIPTION with the RESUME. Only use information that is actually written in them. Do not guess.

Reply with ONLY a JSON object, no other text, in exactly this shape:
{
  "fit_score": <number 0-100>,
  "matched_skills": [<skills the job asks for that ALSO appear in the resume, using the resume's wording>],
  "missing_skills": [<required skills from the job that are NOT in the resume>],
  "years_required": <number or null>,
  "red_flags": [<things like no sponsorship, clearance, citizenship, export control>],
  "summary": "<2 sentences, plain English>"
}

JOB DESCRIPTION:
"""${jobDescription}"""

RESUME:
"""${resumeText}"""`;
}

// Ask Claude. fetchFn is passed in so tests can swap in a fake.
async function askClaude(prompt, fetchFn = fetch) {
  const response = await fetchFn(ANTHROPIC_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    throw new Error(`Claude API error: ${response.status}`);
  }

    const data = await response.json();
  const text = (data.content || [])
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");
  return text;
}

// The model sometimes wraps JSON in ```json fences or adds text. Pull out the object.
function parseJson(text) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("AI did not return JSON");
  }
  return JSON.parse(text.slice(start, end + 1));
}

// VERIFICATION STEP: never trust the AI blindly.
// 1) Every "matched" skill must really appear in the resume text.
// 2) Red flags found by our own rules are added even if the AI missed them.
// 3) The score is kept inside 0-100.
function verifyResult(ai, jobDescription, resumeText) {
  const resumeLower = resumeText.toLowerCase();

  const matched = Array.isArray(ai.matched_skills) ? ai.matched_skills : [];
  const verifiedMatched = matched.filter((s) => resumeLower.includes(String(s).toLowerCase()));
  const unverified = matched.filter((s) => !resumeLower.includes(String(s).toLowerCase()));

  const aiFlags = Array.isArray(ai.red_flags) ? ai.red_flags : [];
    const ruleHits = RED_FLAG_RULES.filter((r) => r.pattern.test(jobDescription));
  const caughtByRules = ruleHits
    .filter((r) => !aiFlags.some((f) => String(f).toLowerCase().includes(r.key)))
    .map((r) => r.flag);

  let score = Number(ai.fit_score);
  if (!Number.isFinite(score)) score = 0;
  score = Math.max(0, Math.min(100, Math.round(score)));

  return {
    fit_score: score,
    matched_skills: verifiedMatched,
    missing_skills: Array.isArray(ai.missing_skills) ? ai.missing_skills : [],
    years_required: ai.years_required ?? null,
    red_flags: [...aiFlags, ...caughtByRules],
    summary: typeof ai.summary === "string" ? ai.summary : "",
    checks: {
      removed_unverified_skills: unverified,   // AI said "matched" but it's not in the resume
      red_flags_caught_by_rules: caughtByRules, // AI missed these, our code caught them
    },
  };
}

async function checkJobFit(jobDescription, resumeText, fetchFn = fetch) {
  if (!jobDescription || !resumeText) {
    const err = new Error("Job description and resume text are both required");
    err.status = 400;
    throw err;
  }
  if (jobDescription.length > MAX_INPUT_CHARS || resumeText.length > MAX_INPUT_CHARS) {
    const err = new Error("Text is too long");
    err.status = 400;
    throw err;
  }

  const raw = await askClaude(buildPrompt(jobDescription, resumeText), fetchFn);
  const ai = parseJson(raw);
  return verifyResult(ai, jobDescription, resumeText);
}

module.exports = { checkJobFit, verifyResult, parseJson, buildPrompt };
