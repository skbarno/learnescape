import assert from "node:assert/strict";
import katex from "katex";
import "katex/contrib/mhchem";

// Required Section 2.2 Math & Chemistry LaTeX Fixtures
const MATH_FIXTURES = [
  { name: "Pythagorean", tex: "a^2 + b^2 = c^2" },
  { name: "Fraction", tex: "s = \\frac{u + v}{2} t" },
  { name: "Root", tex: "v = \\sqrt{u^2 + 2as}" },
  { name: "Power", tex: "E_k = \\frac{1}{2} m v^2" },
  { name: "Subscript", tex: "\\Delta v = v_f - v_i" },
  { name: "Vector", tex: "\\vec{F} = m \\vec{a}" },
  { name: "Integral", tex: "x(t) = \\int_{0}^{t} v(\\tau)\\,d\\tau" },
  { name: "Trig", tex: "F_x = F \\cos\\theta + F \\sin\\theta" },
  { name: "SI Units", tex: "g = 9.8\\,\\text{m/s}^2" },
  { name: "Chemistry mhchem", tex: "\\ce{2H2 + O2 -> 2H2O}" },
  { name: "Chemistry Equilibrium", tex: "\\ce{N2 + 3H2 <=> 2NH3}" },
];

for (const fx of MATH_FIXTURES) {
  const html = katex.renderToString(fx.tex, {
    throwOnError: true,
    strict: false,
  });
  assert(html.includes("katex-html"), `KaTeX failed to produce katex-html for ${fx.name}`);
  assert(!html.includes("katex-error"), `KaTeX parse error in fixture ${fx.name}`);
}

// Sanitizer leak-stripping parity test
const leakSamples = [
  'Here is your answer: [RAG_HIT] chk-phy-kin-1 {"agent":"Retriever","rerankScore":0.44} $a^2 + b^2 = c^2$',
  "```json\n{\"chunkId\":\"chk-1\",\"correctIndex\":0}\n```\nবেগের একক $\\text{m/s}$।",
  "<script>alert(1)</script><tool_call>run</tool_call>ত্বরণ $a = \\frac{v-u}{t}$।",
];

function sanitizeCheck(raw) {
  return raw
    .replace(/```(?:json|typescript|ts|js|xml|yaml)?[\s\S]*?```/gi, " ")
    .replace(/\[(?:RAG|CHUNK|SYSTEM|TOOL|TRACE)[^\]]*\]/gi, " ")
    .replace(/\bchk-[a-z0-9-]+\b/gi, " ")
    .replace(/\{[^{}]*"(?:agent|executionMode|rerankScore|chunkId|quadrant|bloomAttempted|correctIndex)"[^{}]*\}/gi, " ")
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, " ")
    .replace(/<\/?(?:system|assistant|tool_call|function_calls)[^>]*>/gi, " ")
    .trim();
}

for (const sample of leakSamples) {
  const clean = sanitizeCheck(sample);
  assert(!clean.includes("chk-"), "Sanitizer leaked chunk ID");
  assert(!clean.includes("RAG_HIT"), "Sanitizer leaked RAG tag");
  assert(!clean.includes("rerankScore"), "Sanitizer leaked JSON trace");
  assert(!clean.includes("<script"), "Sanitizer leaked script tag");
  assert(clean.includes("$"), "Sanitizer stripped valid math delimiters");
}

console.log(
  JSON.stringify({
    status: "MATH_SANITIZER_PASS",
    fixturesVerified: MATH_FIXTURES.length,
    sanitizationTestsPassed: leakSamples.length,
  })
);
