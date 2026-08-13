const { runStaticAnalysis } = require("./staticAnalysisService");

const {
  analyzeCodeWithAI,
  getSafeCorrectedCode,
} = require("./aiService");

const analyzeCode = async (code, language) => {
  // Run static security/code analysis
  const staticFindings = runStaticAnalysis(
    code,
    language
  );

  // Send code + static findings to AI
  const aiResult = await analyzeCodeWithAI(
    code,
    language,
    staticFindings
  );

  let parsedResult;

  try {
    parsedResult = JSON.parse(aiResult);
  } catch (error) {
    parsedResult = {
      summary: aiResult,
      overallScore: null,
      findings: [],
      securityIssues: [],
      correctedCode: null,
    };
  }

  // Security validation of AI-generated corrected code
  if (parsedResult.correctedCode) {
    parsedResult.correctedCode = await getSafeCorrectedCode(
      parsedResult.correctedCode,
      code,
      language
    );
  }

  return {
    ...parsedResult,
    staticFindings,
  };
};

module.exports = {
  analyzeCode,
};