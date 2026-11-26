/**
 * app.js
 * ---------------------------------------------------------------------------
 * Main UI controller for the Educational Text Simplification & Evaluation Tool.
 * Handles:
 *   - Sample textbook paragraphs for quick testing
 *   - Input validation and error messages
 *   - Rendering original & simplified text with clear highlights
 *   - Displaying difficult-word replacements and the 6 evaluation scores
 */
(function () {
  "use strict";

  // Sample educational paragraphs (Biology, Physics, History) for 1-click testing
  const SAMPLES = {
    biology:
      "Photosynthesis is a fundamental biological mechanism through which green plants utilize sunlight, water, and carbon dioxide to synthesize glucose; consequently, oxygen is released into the surrounding environment as a vital byproduct. Furthermore, this process occurs predominantly inside specialized cell components called chloroplasts, which contain chlorophyll that absorbs light energy.",
    physics:
      "Gravity is a universal phenomenon that causes all objects with mass to attract one another, and the magnitude of this force depends on both their masses and the distance between them. Approximately 9.8 meters per second squared is the acceleration observed near Earth's surface; therefore, objects fall rapidly when air resistance is negligible.",
    history:
      "The Industrial Revolution commenced in Britain during the late 18th century and subsequently transformed predominantly agricultural societies into mechanized urban economies. Numerous technological innovations, such as the steam engine, enabled factories to manufacture goods at an unprecedented rate, which significantly altered daily life and labor conditions."
  };

  // Grab DOM elements once on startup
  const inputTextarea = document.getElementById("input-text");
  const inputStats = document.getElementById("input-stats");
  const simplifyBtn = document.getElementById("simplify-btn");
  const clearBtn = document.getElementById("clear-btn");
  const errorBox = document.getElementById("error-box");
  const resultsSection = document.getElementById("results-section");

  const originalOutput = document.getElementById("original-output");
  const simplifiedOutput = document.getElementById("simplified-output");
  const vocabList = document.getElementById("vocab-list");

  const overallScoreEl = document.getElementById("overall-score");
  const overallBadgeEl = document.getElementById("overall-badge");
  const overallFeedbackEl = document.getElementById("overall-feedback");
  const parametersGrid = document.getElementById("parameters-grid");

  /**
   * Escapes special HTML characters so user input can never inject HTML/scripts.
   */
  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Updates the live word and character count below the textarea.
   */
  function updateInputStats() {
    const text = inputTextarea.value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    const chars = inputTextarea.value.length;
    inputStats.textContent = `${words} words | ${chars} characters`;
  }

  /**
   * Shows or hides the validation error banner.
   */
  function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
  }

  function clearError() {
    errorBox.textContent = "";
    errorBox.classList.add("hidden");
  }

  /**
   * Validates the user's input before running simplification.
   * Returns an error string if invalid, or null if valid.
   */
  function validateInput(text) {
    const trimmed = text.trim();
    if (!trimmed) {
      return "Please enter an educational paragraph before clicking Simplify & Evaluate.";
    }
    if (trimmed.length < 10) {
      return "Input is too short. Please enter at least 10 characters.";
    }
    const words = trimmed.split(/\s+/);
    if (words.length < 3) {
      return "Please enter at least 3 words so the tool can analyze and simplify the text.";
    }
    if (!/[a-zA-Z]{2,}/.test(trimmed)) {
      return "Please enter valid English educational text containing words.";
    }
    if (trimmed.length > 5000) {
      return "Input exceeds 5,000 characters. Please shorten the paragraph and try again.";
    }
    return null;
  }

  /**
   * Highlights difficult words inside an original sentence.
   */
  function highlightOriginalSentence(sentence, replacedWordsSet, wasModified) {
    const safe = escapeHtml(sentence);
    const highlightedWords = safe.replace(/\b([A-Za-z]+)\b/g, (word) => {
      if (replacedWordsSet.has(word.toLowerCase())) {
        return `<span class="highlight-difficult" title="Difficult word">${word}</span>`;
      }
      return word;
    });

    return wasModified
      ? `<span class="sentence-modified">${highlightedWords}</span>`
      : highlightedWords;
  }

  /**
   * Highlights simpler replacement words inside a simplified sentence.
   */
  function highlightSimplifiedSentence(sentence, replacementPhrases, wasModified) {
    let html = escapeHtml(sentence);

    // Highlight each replacement phrase/word (longest first to avoid partial matches)
    const sorted = [...replacementPhrases].sort((a, b) => b.length - a.length);
    for (const phrase of sorted) {
      const escapedPhrase = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(`\\b(${escapedPhrase})\\b`, "gi");
      html = html.replace(
        regex,
        '<span class="highlight-simplified" title="Simplified word">$1</span>'
      );
    }

    return wasModified ? `<span class="sentence-modified">${html}</span>` : html;
  }

  /**
   * Renders the side-by-side Original vs. Simplified text with highlights.
   */
  function renderComparison(result) {
    const replacedSet = new Set(result.wordReplacements.map((w) => w.original));
    const replacementPhrases = Array.from(
      new Set(result.wordReplacements.map((w) => w.replacement.toLowerCase()))
    );

    const origHtml = result.sentenceRecords
      .map((rec) => highlightOriginalSentence(rec.original, replacedSet, rec.wasModified))
      .join(" ");

    const simpHtml = result.sentenceRecords
      .map((rec) =>
        rec.simplifiedParts
          .map((part) => highlightSimplifiedSentence(part, replacementPhrases, rec.wasModified))
          .join(" ")
      )
      .join(" ");

    originalOutput.innerHTML = origHtml;
    simplifiedOutput.innerHTML = simpHtml;
  }

  /**
   * Renders the list of identified difficult words and their simpler alternatives.
   */
  function renderVocabularyList(wordReplacements) {
    if (wordReplacements.length === 0) {
      vocabList.innerHTML =
        '<p class="empty-note">No difficult dictionary words were found in this paragraph.</p>';
      return;
    }

    vocabList.innerHTML = wordReplacements
      .map(
        (item) => `
        <div class="vocab-chip">
          <span class="vocab-old">${escapeHtml(item.original)}</span>
          <span class="vocab-arrow">&rarr;</span>
          <span class="vocab-new">${escapeHtml(item.replacement)}</span>
        </div>
      `
      )
      .join("");
  }

  /**
   * Returns a CSS color variable based on the numeric score.
   */
  function getScoreColor(score) {
    if (score >= 80) return "var(--score-high)";
    if (score >= 60) return "var(--score-mid)";
    return "var(--score-low)";
  }

  /**
   * Renders the overall score card and all 6 evaluation parameter cards.
   */
  function renderEvaluation(evaluation) {
    overallScoreEl.textContent = `${evaluation.overallScore}%`;
    overallBadgeEl.textContent = evaluation.rating;
    overallBadgeEl.className = "quality-badge";

    if (evaluation.overallScore >= 80) {
      overallBadgeEl.classList.add("badge-high");
    } else if (evaluation.overallScore >= 60) {
      overallBadgeEl.classList.add("badge-mid");
    } else {
      overallBadgeEl.classList.add("badge-low");
    }

    overallFeedbackEl.textContent = evaluation.overallFeedback;

    parametersGrid.innerHTML = evaluation.parameters
      .map((param) => {
        const color = getScoreColor(param.score);
        return `
          <div class="param-card">
            <div class="param-header">
              <span class="param-title">${escapeHtml(param.name)}</span>
              <span class="param-score" style="color: ${color};">${param.score}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${param.score}%; background-color: ${color};"></div>
            </div>
            <p class="param-feedback">${escapeHtml(param.feedback)}</p>
          </div>
        `;
      })
      .join("");
  }

  /**
   * Main click handler: validates input, simplifies text, evaluates output, and renders UI.
   */
  function handleSimplifyAndEvaluate() {
    clearError();
    const rawText = inputTextarea.value;
    const validationError = validateInput(rawText);

    if (validationError) {
      showError(validationError);
      resultsSection.classList.add("hidden");
      return;
    }

    try {
      const simplificationResult = window.TextSimplifier.simplifyText(rawText);
      const evaluationResult = window.TextEvaluator.evaluateSimplification(simplificationResult);

      renderComparison(simplificationResult);
      renderVocabularyList(simplificationResult.wordReplacements);
      renderEvaluation(evaluationResult);

      resultsSection.classList.remove("hidden");
    } catch (err) {
      showError("An unexpected error occurred while processing the text. Please try again.");
      console.error(err);
    }
  }

  // Event listeners
  inputTextarea.addEventListener("input", () => {
    updateInputStats();
    if (!errorBox.classList.contains("hidden")) {
      clearError();
    }
  });

  simplifyBtn.addEventListener("click", handleSimplifyAndEvaluate);

  clearBtn.addEventListener("click", () => {
    inputTextarea.value = "";
    updateInputStats();
    clearError();
    resultsSection.classList.add("hidden");
  });

  // Wire up sample paragraph buttons
  document.querySelectorAll("[data-sample]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-sample");
      if (SAMPLES[key]) {
        inputTextarea.value = SAMPLES[key];
        updateInputStats();
        clearError();
      }
    });
  });

  // Initialize word/character counter on page load
  updateInputStats();
})();
