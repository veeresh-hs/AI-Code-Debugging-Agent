import { useEffect, useState } from "react";
import { getAnalyses } from "../services/analysisService";
import "./History.css";

function History() {
  const [analyses, setAnalyses] = useState([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await getAnalyses();

        console.log("History data:", data);

        setAnalyses(data.analyses || []);
      } catch (err) {
        console.error("History error:", err);
        setError("Failed to load analysis history.");
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  const handleViewAnalysis = (analysis) => {
    console.log("View Analysis clicked:", analysis);

    setSelectedAnalysis(analysis);
  };

  const handleCloseAnalysis = () => {
    console.log("Closing analysis");

    setSelectedAnalysis(null);
  };

  const getScoreClass = (score) => {
    if (score < 40) {
      return "history-score-danger";
    }

    if (score < 70) {
      return "history-score-warning";
    }

    return "history-score-good";
  };

  if (loading) {
    return (
      <main className="history-page">
        <div className="history-container">
          <div className="history-loading">
            Loading analysis history...
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="history-page">
        <div className="history-container">
          <div className="history-error">
            {error}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="history-page">
      <div className="history-container">

        {/* HEADER */}
        <header className="history-header">

          <div className="history-brand">
            <span className="history-dot"></span>
            AI CODE DEBUGGING AGENT
          </div>

          <h1>Analysis History</h1>

          <p>
            Review previous code analyses, detected vulnerabilities,
            bugs, static-analysis findings and recommended fixes.
          </p>

        </header>

        {/* HISTORY LIST */}
        {analyses.length === 0 ? (
          <div className="history-empty">
            <h2>No previous analyses</h2>

            <p>
              Your completed code analyses will appear here.
            </p>
          </div>
        ) : (
          <div className="history-list">

            {analyses.map((analysis) => {
              const result = analysis.result || {};

              const score = result.overallScore ?? 0;

              const findings =
                result.findings || [];

              const securityIssues =
                result.securityIssues || [];

              const staticFindings =
                result.staticFindings || [];

              return (
                <article
                  className="history-card"
                  key={analysis._id}
                >

                  {/* CARD HEADER */}
                  <div className="history-card-header">

                    <div>

                      <span className="history-language">
                        {analysis.language?.toUpperCase()}
                      </span>

                      <h2>
                        Code Analysis Report
                      </h2>

                      <p className="history-date">
                        {new Date(
                          analysis.createdAt
                        ).toLocaleString()}
                      </p>

                    </div>

                    <div
                      className={`history-score ${getScoreClass(
                        score
                      )}`}
                    >

                      <span>
                        CODE SCORE
                      </span>

                      <strong>
                        {score}
                      </strong>

                      <small>
                        /100
                      </small>

                    </div>

                  </div>

                  {/* METRICS */}
                  <div className="history-metrics">

                    <div className="history-metric">
                      <span>
                        Findings
                      </span>

                      <strong>
                        {findings.length}
                      </strong>
                    </div>

                    <div className="history-metric">
                      <span>
                        Security Issues
                      </span>

                      <strong>
                        {securityIssues.length}
                      </strong>
                    </div>

                    <div className="history-metric">
                      <span>
                        Static Findings
                      </span>

                      <strong>
                        {staticFindings.length}
                      </strong>
                    </div>

                  </div>

                  {/* VIEW BUTTON */}
                  <div className="history-card-footer">

                    <button
                      type="button"
                      className="view-analysis-button"
                      onClick={() =>
                        handleViewAnalysis(analysis)
                      }
                    >
                      View Analysis →
                    </button>

                  </div>

                </article>
              );
            })}

          </div>
        )}

      </div>

      {/* =========================================
          ANALYSIS MODAL
      ========================================= */}

      {selectedAnalysis && (
        <div className="analysis-modal-overlay">

          <div className="analysis-modal">

            {/* MODAL HEADER */}
            <div className="analysis-modal-header">

              <div>

                <span className="history-language">
                  {selectedAnalysis.language?.toUpperCase()}
                </span>

                <h2>
                  Analysis Details
                </h2>

                <p>
                  {new Date(
                    selectedAnalysis.createdAt
                  ).toLocaleString()}
                </p>

              </div>

              <button
                type="button"
                className="close-modal-button"
                onClick={handleCloseAnalysis}
              >
                ×
              </button>

            </div>

            {/* SCORE */}
            <div className="modal-score-row">

              <div>

                <span className="modal-label">
                  CODE SCORE
                </span>

                <strong>
                  {selectedAnalysis.result?.overallScore ?? 0}
                  <small>/100</small>
                </strong>

              </div>

              <div className="modal-summary">

                <span className="modal-label">
                  SUMMARY
                </span>

                <p>
                  {selectedAnalysis.result?.summary ||
                    "No summary available."}
                </p>

              </div>

            </div>

            {/* ORIGINAL CODE */}
            <section className="modal-section">

              <h3>
                Original Code
              </h3>

              <pre className="modal-code">
                {selectedAnalysis.code ||
                  "No source code available."}
              </pre>

            </section>

            {/* FINDINGS */}
            <section className="modal-section">

              <div className="modal-section-title">

                <h3>
                  Code Findings
                </h3>

                <span>
                  {selectedAnalysis.result?.findings?.length || 0}
                </span>

              </div>

              {selectedAnalysis.result?.findings?.length > 0 ? (

                selectedAnalysis.result.findings.map(
                  (finding, index) => (

                    <div
                      className="modal-finding"
                      key={index}
                    >

                      <div className="modal-finding-header">

                        <div>

                          <span className="modal-category">
                            {finding.category}
                          </span>

                          <h4>
                            {finding.title}
                          </h4>

                        </div>

                        <span
                          className={`modal-severity severity-${finding.severity?.toLowerCase()}`}
                        >
                          {finding.severity}
                        </span>

                      </div>

                      <p className="modal-line">
                        Line {finding.line}
                      </p>

                      <p>
                        {finding.explanation}
                      </p>

                      <div className="modal-fix">

                        <span>
                          RECOMMENDED FIX
                        </span>

                        <p>
                          {finding.recommendation}
                        </p>

                      </div>

                    </div>

                  )
                )

              ) : (

                <div className="modal-empty">
                  No code findings detected.
                </div>

              )}

            </section>

            {/* SECURITY */}
            <section className="modal-section">

              <div className="modal-section-title">

                <h3>
                  Security Analysis
                </h3>

                <span>
                  {selectedAnalysis.result?.securityIssues?.length || 0}
                </span>

              </div>

              {selectedAnalysis.result?.securityIssues?.length > 0 ? (

                selectedAnalysis.result.securityIssues.map(
                  (issue, index) => (

                    <div
                      className="modal-finding"
                      key={index}
                    >

                      <div className="modal-finding-header">

                        <div>

                          <span className="modal-category">
                            SECURITY
                          </span>

                          <h4>
                            {issue.title}
                          </h4>

                        </div>

                        <span
                          className={`modal-severity severity-${issue.severity?.toLowerCase()}`}
                        >
                          {issue.severity}
                        </span>

                      </div>

                      <p>
                        {issue.explanation}
                      </p>

                      <div className="modal-fix">

                        <span>
                          MITIGATION
                        </span>

                        <p>
                          {issue.recommendation}
                        </p>

                      </div>

                    </div>

                  )
                )

              ) : (

                <div className="modal-success">
                  ✓ No security vulnerabilities detected.
                </div>

              )}

            </section>

            {/* STATIC ANALYSIS */}
            <section className="modal-section">

              <div className="modal-section-title">

                <h3>
                  Static Analysis
                </h3>

                <span>
                  {selectedAnalysis.result?.staticFindings?.length || 0}
                </span>

              </div>

              {selectedAnalysis.result?.staticFindings?.length > 0 ? (

                selectedAnalysis.result.staticFindings.map(
                  (finding, index) => (

                    <div
                      className="modal-finding"
                      key={index}
                    >

                      <div className="modal-finding-header">

                        <div>

                          <span className="modal-category">
                            RULE ENGINE
                          </span>

                          <h4>
                            {finding.title}
                          </h4>

                        </div>

                        <span
                          className={`modal-severity severity-${finding.severity?.toLowerCase()}`}
                        >
                          {finding.severity}
                        </span>

                      </div>

                      <p>
                        {finding.explanation}
                      </p>

                      <div className="modal-fix">

                        <span>
                          RECOMMENDATION
                        </span>

                        <p>
                          {finding.recommendation}
                        </p>

                      </div>

                    </div>

                  )
                )

              ) : (

                <div className="modal-empty">
                  No static-analysis findings detected.
                </div>

              )}

            </section>

            {/* CORRECTED CODE */}
            <section className="modal-section">

              <h3>
                Corrected Code
              </h3>

              <pre className="modal-code corrected">
                {selectedAnalysis.result?.correctedCode ||
                  "No corrected code available."}
              </pre>

            </section>

            {/* CLOSE */}
            <div className="modal-footer">

              <button
                type="button"
                className="close-analysis-button"
                onClick={handleCloseAnalysis}
              >
                Close Analysis
              </button>

            </div>

          </div>

        </div>
      )}

    </main>
  );
}

export default History;