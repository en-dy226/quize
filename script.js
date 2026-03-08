// Web Audio API setup
let audioContext = null;

function initAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioContext;
}

// Mobile Menu Functions
function toggleMobileMenu() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.querySelector(".mobile-overlay");
  sidebar.classList.toggle("mobile-visible");
  overlay.classList.toggle("active");
  document.body.style.overflow = sidebar.classList.contains("mobile-visible")
    ? "hidden"
    : "";
}

function closeMobileMenu() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.querySelector(".mobile-overlay");
  sidebar.classList.remove("mobile-visible");
  overlay.classList.remove("active");
  document.body.style.overflow = "";
}

// Note frequencies (A4 = 440Hz standard)
const noteFrequencies = {
  C: 261.63,
  "C#": 277.18,
  D: 293.66,
  "D#": 311.13,
  E: 329.63,
  F: 349.23,
  "F#": 369.99,
  G: 392.0,
  "G#": 415.3,
  A: 440.0,
  "A#": 466.16,
  B: 493.88,
};

// Play a single note with Begena-like sound
function playNote(note, octave = 4, duration = 1.0) {
  try {
    const ctx = initAudioContext();
    const baseFreq = noteFrequencies[note];
    if (!baseFreq) return;

    const frequency = baseFreq * Math.pow(2, octave - 4);
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc1.connect(gain);
    osc2.connect(gain);
    osc3.connect(gain);
    gain.connect(filter);
    filter.connect(ctx.destination);

    osc1.type = "sawtooth";
    osc2.type = "triangle";
    osc3.type = "sine";

    osc1.frequency.value = frequency;
    osc2.frequency.value = frequency * 1.5;
    osc3.frequency.value = frequency * 0.5;

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1500, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(
      500,
      ctx.currentTime + duration,
    );
    filter.Q.value = 1.5;

    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.6, now + 0.005);
    gain.gain.linearRampToValueAtTime(0.4, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.01, now + duration);

    osc1.start(now);
    osc2.start(now);
    osc3.start(now);
    osc1.stop(now + duration);
    osc2.stop(now + duration);
    osc3.stop(now + duration);
  } catch (error) {
    console.error("Error playing note:", error);
  }
}

// Scale formulas
const scaleFormulas = {
  tizita: [2, 2, 3, 2, 3],
  anchi: [1, 4, 1, 3, 3],
  ambassel: [1, 4, 2, 1, 4],
  bati: [4, 1, 2, 4, 1],
  selamta: [2, 3, 2, 2, 3],
};

const chromaticNotes = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];

// Play a sequence of notes (for scales)
async function playScaleSequence(scaleType, rootNote) {
  const formula = scaleFormulas[scaleType];
  const rootIndex = chromaticNotes.indexOf(rootNote);
  if (rootIndex === -1) return;

  const scale = [rootNote];
  let currentIndex = rootIndex;

  for (let i = 0; i < formula.length - 1; i++) {
    currentIndex = (currentIndex + formula[i]) % 12;
    scale.push(chromaticNotes[currentIndex]);
  }
  currentIndex = (currentIndex + formula[formula.length - 1]) % 12;
  scale.push(chromaticNotes[currentIndex]);

  for (let i = 0; i < scale.length; i++) {
    playNote(scale[i], 4, 0.6);
    await new Promise((resolve) => setTimeout(resolve, 600));
  }
}

// Quiz scale names
const quizScaleNames = {
  tizita: "ትዝታ (Tizita)",
  anchi: "አንቺ ሆዬ (Anchi Hoye)",
  ambassel: "አምባሰል (Ambassel)",
  bati: "ባቲ (Bati)",
  selamta: "ሰላምታ (Selamta)",
};

// Formula display format
const formulaDisplay = {
  tizita: "1 — 1 — 1½ — 1 — 1½",
  anchi: "½ — 2 — ½ — 1½ — 1½",
  ambassel: "½ — 2 — 1 — ½ — 2",
  bati: "2 — ½ — 1 — 2 — ½",
  selamta: "1 — 1½ — 1 — 1 — 1½",
};

// Quiz State
const quizState = {
  listening: {
    currentQuestion: 1,
    score: 0,
    totalQuestions: 10,
    currentScale: null,
    currentRoot: null,
    answered: false,
  },
  visual: {
    currentQuestion: 1,
    score: 0,
    totalQuestions: 10,
    currentScale: null,
    currentRoot: null,
    answered: false,
  },
  formula: {
    currentQuestion: 1,
    score: 0,
    totalQuestions: 10,
    currentScale: null,
    answered: false,
  },
};

// Switch quiz mode
function switchQuizMode(mode) {
  document
    .querySelectorAll(".quiz-tab")
    .forEach((tab) => tab.classList.remove("active"));
  event.target.classList.add("active");
  document
    .querySelectorAll(".quiz-content")
    .forEach((content) => content.classList.remove("active"));
  document.getElementById(mode + "Quiz").classList.add("active");
  generateQuestion(mode);
}

// Generate a random question
function generateQuestion(mode) {
  const scales = ["tizita", "anchi", "ambassel", "bati", "selamta"];
  const randomScale = scales[Math.floor(Math.random() * scales.length)];
  const allowedRoots = ["C", "C#", "D"];
  const randomRoot =
    allowedRoots[Math.floor(Math.random() * allowedRoots.length)];

  quizState[mode].currentScale = randomScale;
  quizState[mode].currentRoot = randomRoot;
  quizState[mode].answered = false;

  const feedback = document.getElementById(mode + "Feedback");
  if (feedback) {
    feedback.classList.remove("show", "correct", "incorrect");
    feedback.innerHTML = "";
  }

  const nextBtn = document.querySelector(`#${mode}Quiz .next-btn`);
  if (nextBtn) nextBtn.style.display = "none";

  document.querySelectorAll(`#${mode}Quiz .quiz-option`).forEach((btn) => {
    btn.classList.remove("correct", "incorrect");
    btn.disabled = false;
  });

  if (mode === "visual") displayVisualScale(randomScale, randomRoot);
  else if (mode === "formula") displayFormula(randomScale);
}

// Display visual scale
function displayVisualScale(scaleType, rootNote) {
  const formula = scaleFormulas[scaleType];
  const rootIndex = chromaticNotes.indexOf(rootNote);
  const scale = [rootNote];
  let currentIndex = rootIndex;

  for (let i = 0; i < formula.length - 1; i++) {
    currentIndex = (currentIndex + formula[i]) % 12;
    scale.push(chromaticNotes[currentIndex]);
  }
  currentIndex = (currentIndex + formula[formula.length - 1]) % 12;
  scale.push(chromaticNotes[currentIndex]);

  const display = document.getElementById("visualScaleDisplay");
  if (display) {
    display.innerHTML = scale
      .map(
        (note) =>
          `<div class="step" onclick="playNote('${note}', 4)" style="cursor: pointer;">${note}</div>`,
      )
      .join("");
  }
}

// Display formula
function displayFormula(scaleType) {
  const display = document.getElementById("formulaDisplay");
  if (display) display.textContent = formulaDisplay[scaleType];
}

// Play quiz scale
function playQuizScale() {
  const scaleType = quizState.listening.currentScale;
  const rootNote = quizState.listening.currentRoot;
  if (scaleType && rootNote) playScaleSequence(scaleType, rootNote);
}

// Check answer
function checkAnswer(mode, selectedScale) {
  if (quizState[mode].answered) return false;

  const correctScale = quizState[mode].currentScale;
  if (!correctScale) {
    generateQuestion(mode);
    return false;
  }

  const isCorrect = selectedScale === correctScale;
  quizState[mode].answered = true;

  if (isCorrect) {
    quizState[mode].score++;
    const scoreElement = document.getElementById(mode + "Score");
    if (scoreElement) scoreElement.textContent = quizState[mode].score;
  }

  const buttons = document.querySelectorAll(`#${mode}Quiz .quiz-option`);
  buttons.forEach((btn) => {
    const onclick = btn.getAttribute("onclick");
    if (onclick && onclick.includes(`'${correctScale}'`))
      btn.classList.add("correct");
    else if (onclick && onclick.includes(`'${selectedScale}'`) && !isCorrect)
      btn.classList.add("incorrect");
    btn.disabled = true;
  });

  const feedback = document.getElementById(mode + "Feedback");
  if (feedback) {
    feedback.classList.add("show", isCorrect ? "correct" : "incorrect");
    const scaleName = quizScaleNames[correctScale];
    const scaleFormula = formulaDisplay[correctScale];

    if (isCorrect) {
      feedback.innerHTML = `
        <div style="font-size: 3rem; margin-bottom: 1rem;">✓</div>
        <h4>ትክክል! (Correct!)</h4>
        <p style="font-size: 1.3rem; margin: 1rem 0;">ይህ <strong>${scaleName}</strong> ነው።</p>
        <p style="color: #666;">የቀመሩ: ${scaleFormula}</p>`;

      const nextBtn = document.querySelector(`#${mode}Quiz .next-btn`);
      const retryBtn = document.querySelector(`#${mode}Quiz .retry-btn`);
      if (nextBtn) nextBtn.style.display = "inline-block";
      if (retryBtn) retryBtn.style.display = "none";
    } else {
      feedback.innerHTML = `
        <div style="font-size: 3rem; margin-bottom: 1rem;">✗</div>
        <h4>ስህተት (Incorrect)</h4>
        <p style="font-size: 1.3rem; margin: 1rem 0;">ትክክለኛው መልስ <strong style="color: #51cf66;">${scaleName}</strong> ነው።</p>
        <p style="color: #666; margin-bottom: 1rem;">የቀመሩ: ${scaleFormula}</p>
        <button class="play-quiz-btn" onclick="playCorrectScale('${mode}')" style="margin-top: 1rem;">🔊 ትክክለኛውን ቅኝት ያድምጡ</button>`;

      const nextBtn = document.querySelector(`#${mode}Quiz .next-btn`);
      const retryBtn = document.querySelector(`#${mode}Quiz .retry-btn`);
      if (retryBtn) retryBtn.style.display = "inline-block";
      if (nextBtn) nextBtn.style.display = "inline-block";
    }
  }
  return false;
}

// Play the correct scale
function playCorrectScale(mode) {
  playScaleSequence(quizState[mode].currentScale, quizState[mode].currentRoot);
}

// Retry the same question
function retryQuestion(mode) {
  quizState[mode].answered = false;

  const feedback = document.getElementById(mode + "Feedback");
  if (feedback) {
    feedback.classList.remove("show", "correct", "incorrect");
    feedback.innerHTML = "";
  }

  const retryBtn = document.querySelector(`#${mode}Quiz .retry-btn`);
  const nextBtn = document.querySelector(`#${mode}Quiz .next-btn`);
  if (retryBtn) retryBtn.style.display = "none";
  if (nextBtn) nextBtn.style.display = "none";

  const buttons = document.querySelectorAll(`#${mode}Quiz .quiz-option`);
  buttons.forEach((btn) => {
    btn.classList.remove("correct", "incorrect");
    btn.disabled = false;
  });
}

// Next question
function nextQuestion(mode) {
  if (quizState[mode].currentQuestion >= quizState[mode].totalQuestions) {
    showFinalScore(mode);
    return;
  }

  quizState[mode].currentQuestion++;

  const questionNumElement = document.getElementById(mode + "QuestionNum");
  if (questionNumElement)
    questionNumElement.textContent = quizState[mode].currentQuestion;

  const currentQElement = document.getElementById(mode + "CurrentQ");
  if (currentQElement)
    currentQElement.textContent = quizState[mode].currentQuestion;

  quizState[mode].answered = false;

  const feedback = document.getElementById(mode + "Feedback");
  if (feedback) {
    feedback.classList.remove("show", "correct", "incorrect");
    feedback.innerHTML = "";
  }

  const retryBtn = document.querySelector(`#${mode}Quiz .retry-btn`);
  const nextBtn = document.querySelector(`#${mode}Quiz .next-btn`);
  if (retryBtn) retryBtn.style.display = "none";
  if (nextBtn) nextBtn.style.display = "none";

  const buttons = document.querySelectorAll(`#${mode}Quiz .quiz-option`);
  buttons.forEach((btn) => {
    btn.classList.remove("correct", "incorrect");
    btn.disabled = false;
  });

  generateQuestion(mode);
}

// Show final score
function showFinalScore(mode) {
  const feedback = document.getElementById(mode + "Feedback");
  const score = quizState[mode].score;
  const total = quizState[mode].totalQuestions;
  const percentage = ((score / total) * 100).toFixed(0);

  let message = "",
    emoji = "";
  if (percentage >= 90) {
    message = "በጣም ጥሩ! (Excellent!)";
    emoji = "🌟";
  } else if (percentage >= 70) {
    message = "ጥሩ! (Good!)";
    emoji = "👍";
  } else if (percentage >= 50) {
    message = "መጠነኛ (Fair)";
    emoji = "📚";
  } else {
    message = "ተጨማሪ ልምምድ ያስፈልጋል (Need more practice)";
    emoji = "💪";
  }

  feedback.classList.add("show", "correct");
  feedback.innerHTML = `
    <h4>${emoji} ፈተናው ተጠናቀቀ! (Quiz Complete!)</h4>
    <p style="font-size: 2rem; margin: 1rem 0;">${score}/${total}</p>
    <p style="font-size: 1.3rem; font-weight: bold;">${percentage}% - ${message}</p>
    <button class="practice-btn" onclick="resetQuiz('${mode}')" style="margin-top: 1rem;">🔄 እንደገና ይሞክሩ (Try Again)</button>`;
}

// Reset quiz
function resetQuiz(mode = null) {
  if (mode) {
    quizState[mode].currentQuestion = 1;
    quizState[mode].score = 0;
    quizState[mode].answered = false;

    const questionNumElement = document.getElementById(mode + "QuestionNum");
    const scoreElement = document.getElementById(mode + "Score");
    if (questionNumElement) questionNumElement.textContent = "1";
    if (scoreElement) scoreElement.textContent = "0";

    const currentQElement = document.getElementById(mode + "CurrentQ");
    if (currentQElement) currentQElement.textContent = "1";

    const feedback = document.getElementById(mode + "Feedback");
    if (feedback) {
      feedback.classList.remove("show", "correct", "incorrect");
      feedback.innerHTML = "";
    }

    const retryBtn = document.querySelector(`#${mode}Quiz .retry-btn`);
    const nextBtn = document.querySelector(`#${mode}Quiz .next-btn`);
    if (retryBtn) retryBtn.style.display = "none";
    if (nextBtn) nextBtn.style.display = "none";

    document.querySelectorAll(`#${mode}Quiz .quiz-option`).forEach((btn) => {
      btn.classList.remove("correct", "incorrect");
      btn.disabled = false;
    });

    generateQuestion(mode);
  } else {
    Object.keys(quizState).forEach((m) => {
      quizState[m].currentQuestion = 1;
      quizState[m].score = 0;
      quizState[m].answered = false;

      const questionNumElement = document.getElementById(m + "QuestionNum");
      const scoreElement = document.getElementById(m + "Score");
      if (questionNumElement) questionNumElement.textContent = "1";
      if (scoreElement) scoreElement.textContent = "0";

      const currentQElement = document.getElementById(m + "CurrentQ");
      if (currentQElement) currentQElement.textContent = "1";

      const feedback = document.getElementById(m + "Feedback");
      if (feedback) {
        feedback.classList.remove("show", "correct", "incorrect");
        feedback.innerHTML = "";
      }

      const retryBtn = document.querySelector(`#${m}Quiz .retry-btn`);
      const nextBtn = document.querySelector(`#${m}Quiz .next-btn`);
      if (retryBtn) retryBtn.style.display = "none";
      if (nextBtn) nextBtn.style.display = "none";

      document.querySelectorAll(`#${m}Quiz .quiz-option`).forEach((btn) => {
        btn.classList.remove("correct", "incorrect");
        btn.disabled = false;
      });
    });

    const activeQuiz = document.querySelector(".quiz-content.active");
    if (activeQuiz) {
      const activeMode = activeQuiz.id.replace("Quiz", "");
      generateQuestion(activeMode);
    }
  }
}

// Initialize quiz on page load
setTimeout(() => {
  if (document.getElementById("listeningQuiz")) generateQuestion("listening");
}, 1000);
