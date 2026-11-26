# Educational Text Simplification & Evaluation Tool

A simple, dependency-free web application that takes complex educational paragraphs, simplifies difficult vocabulary and long sentences while preserving key facts and meaning, and evaluates the quality of the simplified text across six metrics.

---

## Features

- **Text Simplification**:
  - Replaces wordy academic phrases (e.g., *"in order to"* → *"to"*, *"due to the fact that"* → *"because"*).
  - Replaces difficult textbook vocabulary with simpler everyday alternatives using a built-in dictionary while keeping core subject terms (like *"photosynthesis"* or *"gravity"*) intact.
  - Splits long, multi-clause sentences into shorter, clearer sentences.
- **Visual Comparison & Highlighting**:
  - Side-by-side display of the **Original Educational Text** and **Generated Simplified Text**.
  - Color-coded highlights for difficult words, simpler replacement words, and modified sentences.
  - Dedicated list of **Identified Difficult Words & Simpler Alternatives**.
- **6-Parameter Quality Evaluation**:
  - **Meaning Preservation**
  - **Information Completeness**
  - **Factual Correctness**
  - **Readability** (Flesch-Kincaid Grade Level comparison)
  - **Vocabulary Simplification**
  - **Sentence Simplification**
  - Displays individual scores (0–100%), brief feedback for each parameter, and an **Overall Simplification Quality Score**.
- **Built-in Samples & Validation**:
  - One-click sample paragraphs (**Biology**, **Physics**, **History**) for quick testing.
  - Friendly input validation for empty, too-short, non-alphabetic, or overly long inputs.

---

## Project Structure

```text
edu-text-simplifier/
├── index.html          # Main web page layout and sections
├── styles.css          # Styling, responsive grid, and highlight colors
├── README.md           # Project documentation and setup instructions
└── js/
    ├── simplifier.js   # Phrase/word simplification and sentence splitting logic
    ├── evaluator.js    # 6-parameter evaluation and overall scoring logic
    └── app.js          # UI controller, input validation, and DOM rendering
```

---

## How It Works

1. **Simplification (`js/simplifier.js`)**:
   - **Phrase Cleanup**: Converts wordy connectors into shorter everyday phrases.
   - **Vocabulary Replacement**: Looks up each word in `DIFFICULT_WORDS` and swaps it for a simpler word while matching the original capitalization.
   - **Sentence Splitting**: Breaks up semicolons and long compound sentences into shorter sentences without breaking comma-separated lists or decimal numbers (e.g., `9.8`).
2. **Evaluation (`js/evaluator.js`)**:
   - Compares the simplified text against the original text to verify that core concepts, numbers, and named terms are preserved, no new ungrounded numbers or flipped negations were introduced, reading grade level improved, and vocabulary/sentences were simplified.
3. **Web Interface (`js/app.js`, `index.html`, `styles.css`)**:
   - Validates user input, runs both engines in the browser, safely escapes HTML, and renders highlighted comparisons, word mappings, and score cards.

---

## How to Run Locally

No installation, build step, or API key is required. You can run it in either of two ways:

### Option 1: Open Directly in Your Browser (Easiest)
1. Open the project folder: `edu-text-simplifier`.
2. Double-click `index.html` (or right-click → **Open with** → your preferred browser such as Chrome, Edge, or Firefox).

### Option 2: Run with a Local Server
If you prefer serving the app over `http://localhost`:

**Using Python (recommended):**
```powershell
cd path\to\edu-text-simplifier
python -m http.server 8765
```
Then open `http://localhost:8765` in your browser.

**Using Node.js:**
```powershell
cd path\to\edu-text-simplifier
npx serve .
```
Then open the local URL printed in your terminal.

---

## Quick Usage Guide

1. Paste an educational paragraph into the text box (or click **Biology**, **Physics**, or **History** to load a sample).
2. Click **Simplify & Evaluate**.
3. Review the side-by-side highlighted comparison, the list of replaced difficult words, and the 6 evaluation scores with feedback.
4. Click **Clear** to reset the form and test another paragraph.
