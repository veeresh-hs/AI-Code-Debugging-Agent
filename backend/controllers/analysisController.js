const CodeAnalysis = require("../models/CodeAnalysis");
const { analyzeCode } = require("../services/analysisService");

const createAnalysis = async (req, res, next) => {
  try {
    const { code, language } = req.body;

    if (!code || !language) {
      return res.status(400).json({
        success: false,
        message: "Code and language are required.",
      });
    }

    const result = await analyzeCode(code, language);

    const analysis = await CodeAnalysis.create({
      code,
      language,
      result,
    });

    res.status(201).json({
      success: true,
      analysis,
    });
  } catch (error) {
    next(error);
  }
};

const getAnalyses = async (req, res, next) => {
  try {
    const analyses = await CodeAnalysis.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: analyses.length,
      analyses,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAnalysis,
  getAnalyses,
};