import { useState } from "react";
import axios from "axios";
import "./JobFitChecker.css";

const API_URL = "https://trackmyjob-geau.onrender.com";

function JobFitChecker() {
  const [jobDescription, setJobDescription] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const checkFit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    if (!jobDescription.trim() || !resumeText.trim()) {
      setError("Please paste both the job description and your resume or skills.");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        `${API_URL}/ai/job-fit`,
        { jobDescription, resumeText },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setResult(response.data);
    } catch (err) {
      console.log(err);
      setError(err.response?.data?.error || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const scoreClass =
    result && result.fit_score >= 70
      ? "fit-score high"
      : result && result.fit_score >= 40
      ? "fit-score medium"
      : "fit-score low";

  return (
    <div className="fit-checker">
      <h2>AI Job Fit Check</h2>
      <p className="fit-subtitle">
        Paste a job description and your resume. AI scores the match, and the app
        double-checks the AI's answer before showing it.
      </p>

      <form onSubmit={checkFit}>
        <label>Job Description:</label>
        <textarea
          rows="6"
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the full job posting here"
        />

        <label>Your Resume or Skills:</label>
        <textarea
          rows="4"
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          placeholder="e.g. Java, Spring Boot, React, PostgreSQL, Docker"
        />

        <button type="submit" className="add-btn" disabled={loading}>
          {loading ? "Checking..." : "Check Fit"}
        </button>
      </form>

      {error && <div className="fit-error">{error}</div>}

      {result && (
        <div className="fit-result">
          <div className={scoreClass}>{result.fit_score}%</div>
          <p className="fit-summary">{result.summary}</p>

          {result.red_flags.length > 0 && (
            <div className="fit-section">
              <h4>⚠️ Red Flags</h4>
              <div className="fit-tags">
                {result.red_flags.map((flag) => (
                  <span key={flag} className="fit-tag red">{flag}</span>
                ))}
              </div>
            </div>
          )}

          <div className="fit-section">
            <h4>✅ Matched Skills</h4>
            <div className="fit-tags">
              {result.matched_skills.length === 0 && <span>None found</span>}
              {result.matched_skills.map((skill) => (
                <span key={skill} className="fit-tag green">{skill}</span>
              ))}
            </div>
          </div>

          <div className="fit-section">
            <h4>❌ Missing Skills</h4>
            <div className="fit-tags">
              {result.missing_skills.length === 0 && <span>None</span>}
              {result.missing_skills.map((skill) => (
                <span key={skill} className="fit-tag gray">{skill}</span>
              ))}
            </div>
          </div>

          {(result.checks.removed_unverified_skills.length > 0 ||
            result.checks.red_flags_caught_by_rules.length > 0) && (
            <div className="fit-checks">
              <strong>Verification:</strong>{" "}
              {result.checks.removed_unverified_skills.length > 0 &&
                `Removed skills the AI claimed but that aren't in your resume: ${result.checks.removed_unverified_skills.join(", ")}. `}
              {result.checks.red_flags_caught_by_rules.length > 0 &&
                `Red flags the AI missed but the app caught: ${result.checks.red_flags_caught_by_rules.join(", ")}.`}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default JobFitChecker;
