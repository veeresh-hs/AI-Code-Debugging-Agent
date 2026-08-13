const Groq = require("groq-sdk");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});


/* =========================================
   MAIN AI ANALYSIS
========================================= */

const analyzeCodeWithAI = async (
  code,
  language,
  staticFindings = []
) => {
  const prompt = `
You are an expert AI Code Review and Debugging Agent.

Analyze the following ${language} source code carefully.

Return ONLY valid JSON.

Use exactly this structure:

{
  "summary": "Short overall assessment",
  "overallScore": 0,
  "findings": [
    {
      "title": "Issue title",
      "category": "Bug | Security | Performance | Code Quality",
      "severity": "Low | Medium | High | Critical",
      "line": "Line number or approximate location",
      "explanation": "Explain the issue simply",
      "recommendation": "Explain how to fix it"
    }
  ],
  "securityIssues": [
    {
      "title": "Security issue title",
      "severity": "Low | Medium | High | Critical",
      "explanation": "Explain the security risk",
      "recommendation": "Explain the mitigation"
    }
  ],
  "correctedCode": "Complete corrected source code"
}

GENERAL RULES:

- Detect bugs and logic errors.
- Detect security vulnerabilities.
- Detect performance problems.
- Detect code-quality and maintainability problems.
- Do not invent vulnerabilities.
- Use severity appropriately.
- overallScore must be an integer from 0 to 100.
- Do not execute the submitted code.
- Keep explanations understandable for a developer.

CORRECTED CODE RULES:

- Return the COMPLETE corrected source code.
- Preserve the original programming language.
- Preserve readable formatting.
- Use proper indentation.
- Put statements on separate lines.
- Put functions in separate blocks.
- Preserve blank lines between logical sections.
- Never minify the code.
- Never return corrected code as a paragraph.
- Never return only changed lines.
- Never use markdown code fences.
- Do not unnecessarily rewrite working code.
- Fix the identified problems.
- The corrected code must itself be secure.

CRITICAL SECURITY RULES:

NEVER use any of these in correctedCode:

- eval()
- new Function()
- Function()
- exec()
- child_process execution
- dynamic code execution

NEVER replace one dangerous dynamic execution mechanism with another.

For example, this is BAD:

const result = eval(userInput);

This is ALSO BAD:

const result = new Function("return " + userInput)();

This is ALSO BAD:

const result = Function("return " + userInput)();

Instead, use explicit parsing, validation, or an allowlist of permitted operations.

For example, if the program needs to support simple mathematical operations:

const allowedOperations = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => a / b
};

const parts = userInput.trim().split(" ");

if (parts.length !== 3) {
  return null;
}

const [left, operator, right] = parts;

const operation = allowedOperations[operator];

if (!operation) {
  return null;
}

const firstNumber = Number(left);
const secondNumber = Number(right);

if (
  !Number.isFinite(firstNumber) ||
  !Number.isFinite(secondNumber)
) {
  return null;
}

return operation(firstNumber, secondNumber);

IMPORTANT:

Use an appropriate safe solution based on the actual source code.

SQL SECURITY:

- Never concatenate untrusted input into SQL queries.
- Use parameterized queries or prepared statements.

INPUT SECURITY:

- Validate user-controlled input.
- Do not trust input simply because it comes from a function argument.

FINAL SECURITY CHECK:

Before returning correctedCode, review the corrected code again.

Make absolutely sure correctedCode does NOT contain:

eval(
new Function(
Function(
exec(
dynamic code execution

STATIC ANALYSIS FINDINGS:

${JSON.stringify(staticFindings, null, 2)}

SOURCE CODE:

${code}
`;

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",

    messages: [
      {
        role: "system",
        content:
          "You are an expert software engineer and application security reviewer. Always return valid JSON matching the requested schema. Never introduce a security vulnerability into correctedCode. Never use eval, new Function, Function, exec, or dynamic code execution in correctedCode.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],

    temperature: 0.1,

    response_format: {
      type: "json_object",
    },
  });

  return completion.choices[0].message.content;
};


/* =========================================
   SECURITY REPAIR
========================================= */

const repairCorrectedCode = async (
  correctedCode,
  originalCode,
  language
) => {
  const prompt = `
You are a senior application security engineer.

The following AI-generated corrected code is NOT safe.

Original ${language} code:

${originalCode}

AI-generated corrected code:

${correctedCode}

Rewrite the corrected code securely.

CRITICAL REQUIREMENTS:

1. Return ONLY the complete corrected source code.
2. Do NOT use markdown.
3. Do NOT use code fences.
4. Preserve the ${language} language.
5. Preserve the intended functionality whenever possible.
6. NEVER use eval().
7. NEVER use new Function().
8. NEVER use Function().
9. NEVER use exec() for untrusted input.
10. NEVER use another dynamic execution mechanism as a replacement.
11. Use explicit parsing and validation.
12. Use an allowlist when the program accepts a limited set of operations.
13. If SQL is involved, use parameterized queries.
14. The final code must be safe by itself.
15. Keep proper indentation and line breaks.
16. Return complete source code, not a partial patch.

Before returning the code, perform a security review of your own correction.
`;

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",

    messages: [
      {
        role: "system",
        content:
          "You are a senior application security engineer. Return only source code. Never use eval, new Function, Function, exec, or dynamic code execution.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],

    temperature: 0,
  });

  return completion.choices[0].message.content.trim();
};


/* =========================================
   HARD SECURITY VALIDATOR
========================================= */

const containsUnsafeExecution = (code) => {
  if (!code) {
    return false;
  }

  const unsafePatterns = [
    /\beval\s*\(/i,
    /\bnew\s+Function\s*\(/i,
    /\bFunction\s*\(/i,
    /\bexec\s*\(/i,
  ];

  return unsafePatterns.some((pattern) =>
    pattern.test(code)
  );
};


/* =========================================
   SAFE CORRECTED CODE
========================================= */

const getSafeCorrectedCode = async (
  correctedCode,
  originalCode,
  language
) => {
  let safeCode = correctedCode;

  /*
   First security check.
  */

  if (!containsUnsafeExecution(safeCode)) {
    return safeCode;
  }

  /*
   If unsafe, send it through a
   security-focused repair pass.
  */

  safeCode = await repairCorrectedCode(
    safeCode,
    originalCode,
    language
  );

  /*
   Validate the repaired code again.
  */

  if (!containsUnsafeExecution(safeCode)) {
    return safeCode;
  }

  /*
   If the AI still produces unsafe code,
   do not return the unsafe correction.
  */

  return [
    "// Secure automatic correction could not be generated.",
    "// The generated correction contained unsafe dynamic code execution.",
    "// Review the security findings and implement explicit",
    "// input validation and parsing instead.",
    "",
    originalCode,
  ].join("\n");
};


module.exports = {
  analyzeCodeWithAI,
  getSafeCorrectedCode,
  containsUnsafeExecution,
};