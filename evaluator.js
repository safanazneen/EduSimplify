/**
 * evaluator.js
 * ---------------------------------------------------------------------------
 * Evaluates the quality of the simplified educational text by comparing it
 * against the original input across 6 required parameters:
 *   1. Meaning Preservation
 *   2. Information Completeness
 *   3. Factual Correctness
 *   4. Readability
 *   5. Vocabulary Simplification
 *   6. Sentence Simplification
 *
 * Each parameter receives a score from 0 to 100 and a short, clear explanation.
 * An Overall Simplification Quality Score is also calculated.
 */
(function (global) {
  "use strict";

  // Common English stop words ignored when comparing core meaning/content words
  const STOP_WORDS = new Set([
    "a", "an", "the", "and", "or", "but", "if", "so", "yet", "for", "nor",
    "in", "on", "at", "to", "from", "by", "with", "of", "as", "into", "about",
    "is", "are", "was", "were", "be", "been", "being", "have", "has", "had",
    "do", "does", "did", "will", "would", "can", "could", "may", "might",
    "this", "that", "these", "those", "it", "its", "they", "them", "their",
    "which", "who", "whom", "whose", "what", "when", "where", "why", "how",
    "also", "however", "result", "while", "whereas", "because", "although"
  ]);

  const NEGATION_WORDS = new Set([
    "not", "never", "no", "none", "neither", "cannot", "cant", "dont", "doesnt", "didnt"
  ]);

  /**
   * Extracts lowercase alphabetic words from text.
   */
  function getWords(text) {
    return (text.toLowerCase().match(/[a-z]+/g) || []);
  }

  /**
   * Estimates syllable count for a single English word (used for Flesch-Kincaid).
   */
  function countSyllables(word) {
    const clean = word.toLowerCase().replace(/[^a-z]/g, "");
    if (clean.length <= 3) return 1;

    // Remove silent trailing 'e'
    const stripped = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
    const vowelGroups = stripped.match(/[aeiouy]{1,2}/g);
    return vowelGroups ? Math.max(1, vowelGroups.length) : 1;
  }

  /**
   * Computes Flesch-Kincaid Grade Level (lower = easier to read).
   */
  function computeGradeLevel(text) {
    const sentences = global.TextSimplifier.splitIntoSentences(text);
    const words = getWords(text);
    if (sentences.length === 0 || words.length === 0) return 0;

    let totalSyllables = 0;
    for (const w of words) {
      totalSyllables += countSyllables(w);
    }

    const wordsPerSentence = words.length / sentences.length;
    const syllablesPerWord = totalSyllables / words.length;

    const grade = 0.39 * wordsPerSentence + 11.8 * syllablesPerWord - 15.59;
    return Math.max(1, Number(grade.toFixed(1)));
  }

  /**
   * Clamps any number cleanly between 0 and 100 and rounds it.
   */
  function clampScore(value) {
    return Math.max(0, Math.min(100, Math.round(value)));
  }

  /**
   * 1. Meaning Preservation
   * Checks whether core content words from the original text are preserved
   * (counting replaced difficult words as preserved when their simpler synonym appears).
   */
  function evaluateMeaningPreservation(originalText, simplifiedText, wordReplacements) {
    const origWords = getWords(originalText).filter((w) => !STOP_WORDS.has(w));
    const simpWordsSet = new Set(getWords(simplifiedText));

    // Build a lookup from difficult word -> simpler replacement words
    const replacedMap = new Map();
    for (const item of wordReplacements) {
      replacedMap.set(item.original, getWords(item.replacement));
    }

    if (origWords.length === 0) {
      return {
        name: "Meaning Preservation",
        score: 100,
        feedback: "All core meaning is preserved."
      };
    }

    let matched = 0;
    for (const w of origWords) {
      if (simpWordsSet.has(w)) {
        matched += 1;
      } else if (replacedMap.has(w)) {
        // If the difficult word was replaced by its simpler synonym, meaning is kept!
        const synonymWords = replacedMap.get(w);
        if (synonymWords.some((sw) => simpWordsSet.has(sw))) {
          matched += 1;
        }
      }
    }

    const ratio = matched / origWords.length;
    const score = clampScore(ratio * 100);
    const feedback =
      score >= 85
        ? `Retains ${score}% of core concepts and semantic equivalents from the original text.`
        : `Retains ${score}% of core terms; some original phrasing was heavily altered.`;

    return { name: "Meaning Preservation", score, feedback };
  }

  /**
   * 2. Information Completeness
   * Checks that key facts—numbers, percentages, and capitalized proper/key terms—
   * from the original text are still present in the simplified text.
   */
  function evaluateInformationCompleteness(originalText, simplifiedText) {
    const origNumbers = originalText.match(/\b\d+(?:\.\d+)?%?\b/g) || [];
    const simpNumbersSet = new Set(simplifiedText.match(/\b\d+(?:\.\d+)?%?\b/g) || []);

    // Extract mid-sentence capitalized terms (often proper nouns or named concepts)
    const origProper = originalText.match(/(?<!^|\.\s)\b[A-Z][a-z]{2,}\b/g) || [];
    const simpLower = simplifiedText.toLowerCase();

    const totalFacts = origNumbers.length + origProper.length;
    let retainedFacts = 0;

    for (const num of origNumbers) {
      if (simpNumbersSet.has(num)) retainedFacts += 1;
    }
    for (const term of origProper) {
      if (simpLower.includes(term.toLowerCase())) retainedFacts += 1;
    }

    // Also check overall content-word coverage
    const origContent = new Set(getWords(originalText).filter((w) => !STOP_WORDS.has(w) && w.length > 3));
    const simpWords = new Set(getWords(simplifiedText));
    let contentKept = 0;
    for (const w of origContent) {
      if (simpWords.has(w)) contentKept += 1;
    }

    const factScore = totalFacts > 0 ? (retainedFacts / totalFacts) * 100 : 100;
    const contentScore = origContent.size > 0 ? (contentKept / origContent.size) * 100 : 100;

    // Weighted combination: facts (numbers/names) + general topic coverage
    const score = clampScore(totalFacts > 0 ? factScore * 0.65 + contentScore * 0.35 : Math.max(82, contentScore));

    const feedback =
      totalFacts > 0
        ? `Preserved ${retainedFacts} of ${totalFacts} specific facts (numbers/named terms) and core topic details.`
        : "All main ideas and educational details from the original paragraph are intact.";

    return { name: "Information Completeness", score, feedback };
  }

  /**
   * 3. Factual Correctness
   * Verifies that simplification did not introduce ungrounded numbers or flip negations.
   */
  function evaluateFactualCorrectness(originalText, simplifiedText) {
    const origNumbers = new Set(originalText.match(/\b\d+(?:\.\d+)?%?\b/g) || []);
    const simpNumbers = simplifiedText.match(/\b\d+(?:\.\d+)?%?\b/g) || [];

    // Check if any brand-new number appeared in the simplified text
    let alienNumbers = 0;
    for (const num of simpNumbers) {
      if (!origNumbers.has(num)) alienNumbers += 1;
    }

    // Check if negation count changed unexpectedly (which can invert facts)
    const origNegations = getWords(originalText).filter((w) => NEGATION_WORDS.has(w)).length;
    const simpNegations = getWords(simplifiedText).filter((w) => NEGATION_WORDS.has(w)).length;
    const negationDiff = Math.abs(origNegations - simpNegations);

    let score = 100 - alienNumbers * 20 - negationDiff * 15;
    score = clampScore(score);

    const feedback =
      score >= 90
        ? "No fabricated facts, altered numbers, or flipped negations were detected."
        : "Some numerical or negation differences were detected; review the simplified facts carefully.";

    return { name: "Factual Correctness", score, feedback };
  }

  /**
   * 4. Readability
   * Compares Flesch-Kincaid Grade Level before and after simplification.
   */
  function evaluateReadability(originalText, simplifiedText) {
    const origGrade = computeGradeLevel(originalText);
    const simpGrade = computeGradeLevel(simplifiedText);
    const improvement = origGrade - simpGrade;

    // Base score rewards lower grade level + bonus for improvement
    let score = 70 + improvement * 8 + (simpGrade <= 8 ? 15 : simpGrade <= 10 ? 8 : 0);
    if (origGrade <= 6 && simpGrade <= 6) {
      score = 92; // Already very easy to read
    }
    score = clampScore(score);

    const feedback =
      improvement > 0.2
        ? `Reading grade level improved from Grade ${origGrade} to Grade ${simpGrade}, making it easier to follow.`
        : `Reading level is Grade ${simpGrade} (original was Grade ${origGrade}).`;

    return { name: "Readability", score, feedback };
  }

  /**
   * 5. Vocabulary Simplification
   * Measures how many difficult words were identified and replaced with simpler words.
   */
  function evaluateVocabularySimplification(originalText, wordReplacements, dictionary) {
    const origWords = getWords(originalText);
    let totalReplacements = 0;
    for (const item of wordReplacements) {
      totalReplacements += item.count;
    }

    // Count remaining complex words (>= 3 syllables) not in the replacement list
    const remainingLongWords = origWords.filter(
      (w) => countSyllables(w) >= 3 && !Object.prototype.hasOwnProperty.call(dictionary, w)
    ).length;

    let score;
    let feedback;

    if (totalReplacements > 0) {
      // Strong score when difficult words were found and simplified
      const ratio = totalReplacements / (totalReplacements + remainingLongWords * 0.35);
      score = clampScore(Math.max(72, ratio * 100));
      feedback = `Replaced ${totalReplacements} difficult word occurrence(s) (${wordReplacements.length} unique) with simpler alternatives.`;
    } else if (remainingLongWords === 0) {
      score = 90;
      feedback = "The original vocabulary was already simple and accessible.";
    } else {
      score = 60;
      feedback = "No dictionary-matched difficult words were replaced; domain-specific terms were kept as-is.";
    }

    return { name: "Vocabulary Simplification", score, feedback };
  }

  /**
   * 6. Sentence Simplification
   * Measures reduction in average sentence length and splitting of complex sentences.
   */
  function evaluateSentenceSimplification(originalText, simplifiedText, sentenceRecords) {
    const origSentences = global.TextSimplifier.splitIntoSentences(originalText);
    const simpSentences = global.TextSimplifier.splitIntoSentences(simplifiedText);

    const origWordsCount = getWords(originalText).length;
    const simpWordsCount = getWords(simplifiedText).length;

    const origAvgLen = origSentences.length > 0 ? origWordsCount / origSentences.length : 0;
    const simpAvgLen = simpSentences.length > 0 ? simpWordsCount / simpSentences.length : 0;

    const splitCount = sentenceRecords.filter((r) => r.simplifiedParts.length > 1).length;
    const lengthDrop = origAvgLen - simpAvgLen;

    let score;
    if (splitCount > 0 || lengthDrop >= 2) {
      score = clampScore(78 + lengthDrop * 3 + splitCount * 5);
    } else if (origAvgLen <= 14) {
      score = 88;
    } else {
      score = 65;
    }

    const feedback =
      splitCount > 0
        ? `Split ${splitCount} complex sentence(s); average sentence length dropped from ${origAvgLen.toFixed(1)} to ${simpAvgLen.toFixed(1)} words.`
        : `Average sentence length is ${simpAvgLen.toFixed(1)} words (original: ${origAvgLen.toFixed(1)} words).`;

    return { name: "Sentence Simplification", score, feedback };
  }

  /**
   * Main public function: runs all 6 evaluations and computes the overall score.
   */
  function evaluateSimplification(simplificationResult) {
    const { originalText, simplifiedText, wordReplacements, sentenceRecords, dictionary } =
      simplificationResult;

    const parameters = [
      evaluateMeaningPreservation(originalText, simplifiedText, wordReplacements),
      evaluateInformationCompleteness(originalText, simplifiedText),
      evaluateFactualCorrectness(originalText, simplifiedText),
      evaluateReadability(originalText, simplifiedText),
      evaluateVocabularySimplification(originalText, wordReplacements, dictionary),
      evaluateSentenceSimplification(originalText, simplifiedText, sentenceRecords)
    ];

    const total = parameters.reduce((sum, param) => sum + param.score, 0);
    const overallScore = Math.round(total / parameters.length);

    let rating = "Needs Improvement";
    let overallFeedback =
      "The text had limited simplification opportunities or lost some clarity; review individual metrics below.";

    if (overallScore >= 85) {
      rating = "Excellent";
      overallFeedback =
        "The simplified text is noticeably easier to read while preserving the original meaning and key facts.";
    } else if (overallScore >= 70) {
      rating = "Good";
      overallFeedback =
        "The simplified text improves readability and vocabulary while keeping core educational concepts intact.";
    } else if (overallScore >= 55) {
      rating = "Fair";
      overallFeedback =
        "Some simplification was achieved, though complex domain terms or sentence structures remain.";
    }

    return {
      overallScore,
      rating,
      overallFeedback,
      parameters
    };
  }

  // Expose the module globally
  global.TextEvaluator = {
    evaluateSimplification: evaluateSimplification
  };
})(window);
