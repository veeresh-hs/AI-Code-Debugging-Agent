import { useState } from "react";
import { createAnalysis } from "../services/analysisService";
import "./Analyzer.css";

function Analyzer() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleAnalyze = async () => {
    if (!code.trim()) {
      setError("Enter code before starting the analysis.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult(null);
      setCopied(false);

      const data = await createAnalysis(code, language);
      setResult(data.analysis.result);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Analysis failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = async () => {
    if (!result?.correctedCode) return;

    try {
      await navigator.clipboard.writeText(result.correctedCode);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (err) {
      setError("Unable to copy the corrected code.");
    }
  };

  const getSeverityClass = (severity) => {
    return `severity-${severity?.toLowerCase()}`;
  };

  const findings = result?.findings || [];
  const securityIssues = result?.securityIssues || [];
  const staticFindings = result?.staticFindings || [];

  return (
    <main className="analyzer-page">
      <div className="analyzer-container">

        {/* HEADER */}
        <header className="page-header">
          <div>
            <div className="brand-line">
              <span className="brand-dot"></span>
              AI CODE DEBUGGING AGENT
            </div>

            <h1>Code Intelligence Workspace</h1>

            <p>
              Detect bugs, security vulnerabilities and code-quality
              issues using static analysis and AI-powered reasoning.
            </p>
          </div>
        </header>

        {/* WORKSPACE */}
        <section className="workspace">

          {/* CODE EDITOR */}
          <div className="editor-card">
            <div className="card-header">
              <div>
                <span className="card-label">SOURCE CODE</span>
                <h2>Code Editor</h2>
              </div>

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                disabled={loading}
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
              </select>
            </div>

            <div className="editor-wrapper">
              <div className="editor-topbar">
                <span className="window-dot red"></span>
                <span className="window-dot yellow"></span>
                <span className="window-dot green"></span>

                <span className="file-name">
                  main.
                  {language === "cpp"
                    ? "cpp"
                    : language === "javascript"
                    ? "js"
                    : language}
                </span>
              </div>

              <textarea
                className="code-editor"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="// Paste your code here..."
                disabled={loading}
                spellCheck="false"
              />
            </div>

            <div className="editor-footer">
              <span>{code.length} characters</span>

              <button
                className="analyze-button"
                onClick={handleAnalyze}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Analyzing
                  </>
                ) : (
                  "Analyze Code →"
                )}
              </button>
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}
          </div>

          {/* RESULTS */}
          {result && (
            <div className="results">

              {/* RESULTS HEADER */}
              <div className="results-header">
                <div>
                  <span className="card-label">
                    ANALYSIS REPORT
                  </span>

                  <h2>Review Results</h2>
                </div>

                <div
                  className={`score ${
                    result.overallScore < 40
                      ? "score-danger"
                      : result.overallScore < 70
                      ? "score-warning"
                      : "score-good"
                  }`}
                >
                  <span>CODE SCORE</span>

                  <strong>
                    {result.overallScore}
                  </strong>

                  <small>/100</small>
                </div>
              </div>

              {/* SUMMARY */}
              <div className="summary">
                <span className="summary-label">
                  SUMMARY
                </span>

                <p>{result.summary}</p>
              </div>

              {/* METRICS */}
              <div className="metrics">
                <div className="metric">
                  <span>Findings</span>
                  <strong>{findings.length}</strong>
                </div>

                <div className="metric">
                  <span>Security Issues</span>
                  <strong>{securityIssues.length}</strong>
                </div>

                <div className="metric">
                  <span>Static Findings</span>
                  <strong>{staticFindings.length}</strong>
                </div>
              </div>

              {/* CODE FINDINGS */}
              <section className="report-section">
                <div className="section-title">
                  <div>
                    <span className="section-number">
                      01
                    </span>

                    <h3>Code Findings</h3>
                  </div>

                  <span className="count">
                    {findings.length}
                  </span>
                </div>

                {findings.length > 0 ? (
                  findings.map((finding, index) => (
                    <div
                      className="finding"
                      key={index}
                    >
                      <div className="finding-header">
                        <div>
                          <span className="finding-category">
                            {finding.category}
                          </span>

                          <h4>{finding.title}</h4>
                        </div>

                        <span
                          className={`severity ${getSeverityClass(
                            finding.severity
                          )}`}
                        >
                          {finding.severity}
                        </span>
                      </div>

                      <div className="finding-info">
                        <span>
                          Line {finding.line}
                        </span>
                      </div>

                      <p>
                        {finding.explanation}
                      </p>

                      <div className="fix">
                        <span>
                          RECOMMENDED FIX
                        </span>

                        <p>
                          {finding.recommendation}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty">
                    No code issues detected.
                  </div>
                )}
              </section>

              {/* SECURITY ANALYSIS */}
              <section className="report-section">
                <div className="section-title">
                  <div>
                    <span className="section-number">
                      02
                    </span>

                    <h3>Security Analysis</h3>
                  </div>

                  <span className="count">
                    {securityIssues.length}
                  </span>
                </div>

                {securityIssues.length > 0 ? (
                  securityIssues.map((issue, index) => (
                    <div
                      className="security-finding"
                      key={index}
                    >
                      <div className="finding-header">
                        <div>
                          <span className="finding-category">
                            SECURITY
                          </span>

                          <h4>{issue.title}</h4>
                        </div>

                        <span
                          className={`severity ${getSeverityClass(
                            issue.severity
                          )}`}
                        >
                          {issue.severity}
                        </span>
                      </div>

                      <p>
                        {issue.explanation}
                      </p>

                      <div className="fix">
                        <span>
                          MITIGATION
                        </span>

                        <p>
                          {issue.recommendation}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="success-message">
                    ✓ No security vulnerabilities detected.
                  </div>
                )}
              </section>

              {/* STATIC ANALYSIS */}
              <section className="report-section">
                <div className="section-title">
                  <div>
                    <span className="section-number">
                      03
                    </span>

                    <h3>Static Analysis</h3>
                  </div>

                  <span className="count">
                    {staticFindings.length}
                  </span>
                </div>

                {staticFindings.length > 0 ? (
                  staticFindings.map((finding, index) => (
                    <div
                      className="static-finding"
                      key={index}
                    >
                      <div className="finding-header">
                        <div>
                          <span className="finding-category">
                            RULE ENGINE
                          </span>

                          <h4>{finding.title}</h4>
                        </div>

                        <span
                          className={`severity ${getSeverityClass(
                            finding.severity
                          )}`}
                        >
                          {finding.severity}
                        </span>
                      </div>

                      <p>
                        {finding.explanation}
                      </p>

                      <div className="fix">
                        <span>
                          RECOMMENDATION
                        </span>

                        <p>
                          {finding.recommendation}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty">
                    No static-analysis issues detected.
                  </div>
                )}
              </section>

              {/* CORRECTED CODE */}
              <section className="report-section corrected-code-section">

                <div className="section-title corrected-code-title">
                  <div>
                    <span className="section-number">
                      04
                    </span>

                    <h3>Corrected Code</h3>
                  </div>
                </div>

                <div className="corrected-code-card">

                  <div className="corrected-code-header">
                    <div>
                      <span className="corrected-code-label">
                        AI-GENERATED SAFER VERSION
                      </span>

                      <p>
                        Suggested corrected version based on
                        the detected issues.
                      </p>
                    </div>

                    <button
                      type="button"
                      className={`copy-code-button ${
                        copied ? "copied" : ""
                      }`}
                      onClick={handleCopyCode}
                      disabled={!result.correctedCode}
                    >
                      {copied ? "✓ Copied" : "Copy Code"}
                    </button>
                  </div>

                  <pre className="corrected-code">
                    {result.correctedCode ||
                      "No corrected code available."}
                  </pre>

                </div>

              </section>

            </div>
          )}

        </section>
      </div>
    </main>
  );
}

export default Analyzer;