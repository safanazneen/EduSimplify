/**
 * simplifier.js
 * ---------------------------------------------------------------------------
 * Simplifies educational text in three easy-to-follow steps:
 *   1. Replace wordy academic phrases with shorter everyday phrases.
 *   2. Replace difficult vocabulary words with simpler alternatives.
 *   3. Split long or multi-clause sentences into shorter, clearer sentences.
 *
 * All functions are attached to `window.TextSimplifier` so the app works
 * directly in any browser without needing a build tool or server.
 */
(function (global) {
  "use strict";

  // -------------------------------------------------------------------------
  // 1. Wordy Phrases -> Shorter Everyday Phrases
  // Replacing these first makes sentences cleaner before we split them.
  // -------------------------------------------------------------------------
  const PHRASE_REPLACEMENTS = [
    { pattern: /\bdue to the fact that\b/gi, replacement: "because" },
    { pattern: /\bin order to\b/gi, replacement: "to" },
    { pattern: /\ba large number of\b/gi, replacement: "many" },
    { pattern: /\ba significant amount of\b/gi, replacement: "much" },
    { pattern: /\bat the present time\b/gi, replacement: "now" },
    { pattern: /\bin the event that\b/gi, replacement: "if" },
    { pattern: /\bhas the ability to\b/gi, replacement: "can" },
    { pattern: /\bis able to\b/gi, replacement: "can" },
    { pattern: /\bfor the purpose of\b/gi, replacement: "for" },
    { pattern: /\bwith regard to\b/gi, replacement: "about" },
    { pattern: /\bas a consequence of\b/gi, replacement: "because of" },
    { pattern: /\bin addition to\b/gi, replacement: "besides" },
    { pattern: /\bsurrounding environment\b/gi, replacement: "area around it" }
  ];

  // -------------------------------------------------------------------------
  // 2. Difficult Vocabulary Dictionary
  // Maps common textbook/academic words to simpler, student-friendly words.
  // Core subject nouns (like "photosynthesis" or "gravity") are intentionally
  // NOT replaced so important educational concepts stay intact.
  // -------------------------------------------------------------------------
  const DIFFICULT_WORDS = {
    abundant: "plentiful",
    accelerate: "speed up",
    accelerated: "sped up",
    accelerates: "speeds up",
    accumulate: "collect",
    accumulated: "collected",
    accurate: "exact",
    acquire: "get",
    acquired: "got",
    additional: "extra",
    additionally: "also",
    adjacent: "next to",
    advantageous: "helpful",
    adversely: "harmfully",
    advocate: "support",
    alleviate: "ease",
    alter: "change",
    altered: "changed",
    alternative: "other",
    approximately: "about",
    ascertain: "find out",
    assist: "help",
    assisted: "helped",
    assists: "helps",
    attain: "reach",
    attribute: "quality",
    beneficial: "helpful",
    calculate: "find",
    capability: "ability",
    cease: "stop",
    ceased: "stopped",
    characteristic: "feature",
    characteristics: "features",
    clarify: "explain",
    collaborate: "work together",
    commence: "start",
    commenced: "started",
    communicate: "share",
    component: "part",
    components: "parts",
    comprehend: "understand",
    comprise: "include",
    comprises: "includes",
    conceal: "hide",
    concentrate: "focus",
    conclude: "decide",
    consequently: "so",
    considerable: "large",
    consist: "are made",
    consists: "is made",
    construct: "build",
    constructed: "built",
    consume: "use up",
    consumed: "used up",
    consumes: "uses up",
    contemporary: "modern",
    continuous: "nonstop",
    contribute: "add",
    contributed: "added",
    convert: "turn into",
    converted: "turned into",
    converts: "turns into",
    crucial: "key",
    decrease: "drop",
    decreased: "dropped",
    demonstrate: "show",
    demonstrated: "shown",
    demonstrates: "shows",
    depict: "show",
    derive: "get",
    derived: "gotten",
    describe: "explain",
    detect: "find",
    detected: "found",
    determine: "find out",
    determined: "found out",
    diminish: "reduce",
    diminished: "reduced",
    discover: "find",
    disseminate: "spread",
    distinct: "clear",
    diverse: "varied",
    dominate: "control",
    drastically: "greatly",
    elaborate: "detailed",
    elevate: "raise",
    eliminate: "remove",
    eliminated: "removed",
    emerge: "appear",
    emerged: "appeared",
    employ: "use",
    employed: "used",
    enable: "allow",
    enables: "allows",
    encounter: "meet",
    endeavor: "try",
    enhance: "improve",
    enhanced: "improved",
    enormous: "huge",
    ensure: "make sure",
    environment: "surroundings",
    equilibrium: "balance",
    equivalent: "equal",
    essential: "necessary",
    establish: "set up",
    established: "set up",
    evaluate: "check",
    evident: "clear",
    examine: "study",
    examined: "studied",
    excessive: "too much",
    exhibit: "show",
    exhibits: "shows",
    expand: "grow",
    expanded: "grew",
    expedite: "speed up",
    experience: "go through",
    explicitly: "clearly",
    extensive: "wide",
    extract: "take out",
    facilitate: "help",
    facilitates: "helps",
    factor: "cause",
    factors: "causes",
    feasible: "possible",
    fluctuate: "change",
    formulate: "create",
    frequently: "often",
    function: "role",
    fundamental: "basic",
    furthermore: "also",
    generate: "make",
    generated: "made",
    generates: "makes",
    gradually: "slowly",
    hazardous: "dangerous",
    however: "but",
    hypothesis: "educated guess",
    identify: "find",
    identified: "found",
    illustrate: "show",
    illustrates: "shows",
    implement: "carry out",
    implemented: "carried out",
    important: "key",
    inadequate: "not enough",
    indicate: "show",
    indicated: "showed",
    indicates: "shows",
    individual: "single",
    inevitable: "certain",
    influence: "affect",
    influenced: "affected",
    initial: "first",
    initially: "at first",
    initiate: "start",
    initiated: "started",
    innovative: "new",
    insufficient: "not enough",
    integrate: "combine",
    integrated: "combined",
    interact: "work together",
    interdependent: "connected",
    interpret: "explain",
    investigate: "study",
    investigated: "studied",
    locate: "find",
    located: "found",
    magnitude: "size",
    maintain: "keep",
    maintained: "kept",
    maintains: "keeps",
    major: "main",
    manufacture: "make",
    manufactured: "made",
    maximize: "increase",
    mechanism: "process",
    mechanisms: "processes",
    methodology: "method",
    minimize: "reduce",
    modify: "change",
    modified: "changed",
    monitor: "watch",
    moreover: "also",
    necessary: "needed",
    nevertheless: "still",
    numerous: "many",
    objective: "goal",
    observe: "see",
    observed: "noticed",
    observes: "sees",
    obtain: "get",
    obtained: "got",
    obtains: "gets",
    occur: "happen",
    occurred: "happened",
    occurs: "happens",
    optimal: "best",
    originate: "start",
    originated: "started",
    participate: "join",
    particular: "specific",
    perceive: "see",
    perform: "do",
    performed: "did",
    permanent: "lasting",
    permit: "allow",
    persuade: "convince",
    phenomenon: "event",
    phenomena: "events",
    possess: "have",
    possesses: "has",
    potential: "possible",
    predominantly: "mostly",
    preserve: "keep",
    prevent: "stop",
    previously: "before",
    primary: "main",
    primarily: "mostly",
    principal: "main",
    prior: "earlier",
    proceed: "go on",
    produce: "make",
    produced: "made",
    produces: "makes",
    prohibit: "ban",
    prominent: "well-known",
    provide: "give",
    provided: "gave",
    provides: "gives",
    purchase: "buy",
    rapidly: "quickly",
    regulate: "control",
    regulates: "controls",
    release: "let out",
    released: "let out",
    releases: "lets out",
    relevant: "related",
    relocate: "move",
    remain: "stay",
    remains: "stays",
    require: "need",
    required: "needed",
    requires: "needs",
    reside: "live",
    retain: "keep",
    retained: "kept",
    reveal: "show",
    reveals: "shows",
    severe: "serious",
    significant: "important",
    significantly: "greatly",
    similarly: "likewise",
    simultaneously: "at the same time",
    strategy: "plan",
    subsequent: "next",
    subsequently: "later",
    substantial: "large",
    sufficient: "enough",
    synthesize: "combine",
    synthesized: "combined",
    terminate: "end",
    terminated: "ended",
    therefore: "so",
    transform: "change",
    transformed: "changed",
    transforms: "changes",
    transmit: "send",
    transmitted: "sent",
    transmits: "sends",
    tremendous: "huge",
    ultimately: "finally",
    undergo: "go through",
    utilize: "use",
    utilized: "used",
    utilizes: "uses",
    validate: "prove",
    various: "many",
    verify: "check",
    vital: "needed",
    witness: "see"
  };

  /**
   * Matches the capitalization style of the original word onto its replacement.
   * Example: "Utilize" -> "Use", "UTILIZE" -> "USE", "utilize" -> "use".
   */
  function matchCase(originalWord, replacement) {
    if (originalWord === originalWord.toUpperCase()) {
      return replacement.toUpperCase();
    }
    if (originalWord[0] === originalWord[0].toUpperCase()) {
      return replacement.charAt(0).toUpperCase() + replacement.slice(1);
    }
    return replacement;
  }

  /**
   * Capitalizes the first letter of a sentence and ensures it ends with punctuation.
   */
  function cleanSentence(sentence) {
    let trimmed = sentence.trim();
    if (!trimmed) return "";

    // Capitalize first character
    trimmed = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);

    // Add a period if the sentence doesn't already end with ., !, or ?
    if (!/[.!?]$/.test(trimmed)) {
      trimmed += ".";
    }
    return trimmed;
  }

  /**
   * Splits a paragraph into individual sentences.
   * Keeps decimal numbers like "9.8" intact instead of splitting at the dot.
   */
  function splitIntoSentences(text) {
    // Match sequences ending with ., !, or ?, while ignoring dots followed by a digit (e.g. 9.8)
    const matches = text.trim().match(/(?:[^.!?]|\.(?=\d))+[.!?]*/g);
    return matches ? matches.map((s) => s.trim()).filter(Boolean) : [];
  }

  /**
   * Checks if a sentence is considered "complex" (long or multi-clause).
   */
  function isComplexSentence(sentence) {
    const wordCount = sentence.trim().split(/\s+/).length;
    const hasSemicolon = sentence.includes(";");
    const hasConnector = /,\s*(which|because|although|whereas|while|and|but|so)\s+/i.test(sentence);
    return wordCount >= 18 || hasSemicolon || (wordCount >= 12 && hasConnector);
  }

  /**
   * Simplifies a single sentence:
   *  - Applies phrase replacements
   *  - Replaces difficult words from DIFFICULT_WORDS
   *  - Splits long/multi-clause sentences into shorter, clearer sentences
   */
  function simplifySingleSentence(sentence, replacementMap) {
    let text = sentence;

    // Step A: Replace wordy phrases
    for (const item of PHRASE_REPLACEMENTS) {
      text = text.replace(item.pattern, (match) => matchCase(match, item.replacement));
    }

    // Step B: Replace difficult vocabulary words using word boundaries (\b)
    text = text.replace(/\b([A-Za-z]+)\b/g, (word) => {
      const lower = word.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(DIFFICULT_WORDS, lower)) {
        const simple = DIFFICULT_WORDS[lower];
        const casedSimple = matchCase(word, simple);

        // Record this replacement so we can display it in the UI
        if (!replacementMap.has(lower)) {
          replacementMap.set(lower, {
            original: lower,
            replacement: simple,
            count: 1
          });
        } else {
          replacementMap.get(lower).count += 1;
        }
        return casedSimple;
      }
      return word;
    });

    // Step C: Split complex sentences into shorter sentences
    let parts = [text];

    // 1. Always split on semicolons (";") because they join two complete thoughts
    if (text.includes(";")) {
      parts = text.split(/\s*;\s*/).filter(Boolean);
    }

    // 2. If any resulting part is still long (>= 16 words), split at clear clause boundaries
    const finalParts = [];
    for (const part of parts) {
      const words = part.trim().split(/\s+/);
      if (words.length >= 16) {
        // Split on ", which " -> ". This " (or ". These " for plural verbs)
        if (/,\s+which\s+/i.test(part)) {
          const subParts = part.split(/,\s+which\s+/i);
          finalParts.push(cleanSentence(subParts[0]));
          for (let i = 1; i < subParts.length; i++) {
            const firstWord = (subParts[i].trim().split(/\s+/)[0] || "").toLowerCase();
            const isSingularVerb = /^(is|was|has|does|can|will|may)$/.test(firstWord) || firstWord.endsWith("s");
            const pronoun = isSingularVerb ? "This " : "These ";
            finalParts.push(cleanSentence(pronoun + subParts[i]));
          }
          continue;
        }

        // Split on ", and " / ", but " / ", so " / ", while " / ", whereas "
        // Skip if the sentence has multiple commas (likely a list like "A, B, and C")
        const coordMatch =
          part.split(",").length === 2 &&
          part.match(/^(.{25,}?),\s+(and|but|so|while|whereas)\s+(.{20,})$/i);
        if (coordMatch) {
          const firstHalf = coordMatch[1];
          const conjunction = coordMatch[2].toLowerCase();
          const secondHalf = coordMatch[3];

          finalParts.push(cleanSentence(firstHalf));
          if (conjunction === "but" || conjunction === "whereas") {
            finalParts.push(cleanSentence("However, " + secondHalf));
          } else if (conjunction === "so") {
            finalParts.push(cleanSentence("As a result, " + secondHalf));
          } else {
            finalParts.push(cleanSentence(secondHalf));
          }
          continue;
        }
      }
      finalParts.push(cleanSentence(part));
    }

    return finalParts.filter(Boolean);
  }

  /**
   * Main public function: simplifies an entire educational paragraph.
   * Returns both the final simplified text and detailed metadata for highlighting
   * and evaluation.
   */
  function simplifyText(inputText) {
    const originalSentences = splitIntoSentences(inputText);
    const replacementMap = new Map();
    const sentenceRecords = [];
    const allSimplifiedSentences = [];

    for (const origSentence of originalSentences) {
      const wasComplex = isComplexSentence(origSentence);
      const simplifiedParts = simplifySingleSentence(origSentence, replacementMap);
      const combinedSimplified = simplifiedParts.join(" ");

      // A sentence is marked as modified if it was split or its wording changed
      const wasModified =
        simplifiedParts.length > 1 ||
        combinedSimplified.toLowerCase() !== cleanSentence(origSentence).toLowerCase();

      sentenceRecords.push({
        original: origSentence,
        simplifiedParts: simplifiedParts,
        wasComplex: wasComplex,
        wasModified: wasModified
      });

      allSimplifiedSentences.push(...simplifiedParts);
    }

    return {
      originalText: inputText.trim(),
      simplifiedText: allSimplifiedSentences.join(" "),
      originalSentences: originalSentences,
      simplifiedSentences: allSimplifiedSentences,
      sentenceRecords: sentenceRecords,
      wordReplacements: Array.from(replacementMap.values()),
      dictionary: DIFFICULT_WORDS
    };
  }

  // Expose the module globally
  global.TextSimplifier = {
    simplifyText: simplifyText,
    splitIntoSentences: splitIntoSentences,
    isComplexSentence: isComplexSentence,
    DIFFICULT_WORDS: DIFFICULT_WORDS
  };
})(window);
