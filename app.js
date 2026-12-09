const sampleText = "Good work often comes from small, deliberate improvements. Stay curious, keep a steady rhythm, and let accuracy lead the way.";

const display = document.getElementById("textDisplay");
const input = document.getElementById("typingInput");
const wpmValue = document.getElementById("wpm");
const accuracyValue = document.getElementById("accuracy");
const timeValue = document.getElementById("timeLeft");
const hint = document.getElementById("typingHint");
const resetButton = document.getElementById("resetButton");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const durationSelect = document.getElementById("durationSelect");
const sampleMode = document.getElementById("sampleMode");
const customMode = document.getElementById("customMode");
const customPanel = document.getElementById("customPanel");
const customText = document.getElementById("customText");
const applyTextButton = document.getElementById("applyText");
const characterCount = document.getElementById("characterCount");

const MAX_TEXT_LENGTH = 1200;
let sessionText = sampleText;
let sessionSeconds = Number(durationSelect.value);
let startedAt = null;
let deadline = null;
let intervalId = null;
let finished = false;
let characterSpans = [];

function buildTextDisplay() {
  const fragment = document.createDocumentFragment();
  characterSpans = [...sessionText].map((character) => {
    const span = document.createElement("span");
    span.className = "char";
    span.textContent = character;
    fragment.appendChild(span);
    return span;
  });
  display.replaceChildren(fragment);
  updateTextDisplay("");
}

function updateTextDisplay(typed = "") {
  characterSpans.forEach((span, index) => {
    span.className = "char";
    if (index < typed.length) {
      span.classList.add(typed[index] === sessionText[index] ? "correct" : "incorrect");
    } else if (index === typed.length && !finished) {
      span.classList.add("current");
    }
  });
}

function updateMetrics() {
  const typed = input.value;
  let correct = 0;

  for (let index = 0; index < typed.length; index += 1) {
    if (typed[index] === sessionText[index]) correct += 1;
  }

  const accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 100;
  const elapsedMinutes = startedAt
    ? Math.max((Date.now() - startedAt) / 60000, 1 / 60)
    : 1;

  wpmValue.textContent = String(Math.round((correct / 5) / elapsedMinutes));
  accuracyValue.textContent = String(accuracy);
}

function stopTimer() {
  if (intervalId !== null) {
    window.clearInterval(intervalId);
    intervalId = null;
  }
}

function finishSession(message = "Session complete. Take a moment to review your accuracy.") {
  if (finished) return;
  finished = true;
  stopTimer();
  input.disabled = true;
  hint.textContent = message;
  updateTextDisplay(input.value);
  updateMetrics();
}

function updateTimer() {
  if (!deadline || finished) return;
  const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
  timeValue.textContent = String(remaining);
  if (remaining === 0) finishSession();
}

function startTimer() {
  if (startedAt !== null || finished) return;
  startedAt = Date.now();
  deadline = startedAt + sessionSeconds * 1000;
  hint.textContent = "You're in the flow. Keep going.";
  intervalId = window.setInterval(updateTimer, 250);
  updateTimer();
}

function resetSession() {
  stopTimer();
  startedAt = null;
  deadline = null;
  finished = false;
  input.disabled = false;
  input.value = "";
  timeValue.textContent = String(sessionSeconds);
  hint.textContent = "The session begins when you start typing.";
  updateTextDisplay();
  updateMetrics();
}

function setSessionText(text) {
  const cleanText = text.trim().slice(0, MAX_TEXT_LENGTH);
  if (cleanText.length < 10) {
    hint.textContent = "Add at least 10 characters to start a practice.";
    return false;
  }

  resetSession();
  sessionText = cleanText;
  input.maxLength = sessionText.length;
  buildTextDisplay();
  hint.textContent = "The session begins when you start typing.";
  return true;
}

input.addEventListener("input", () => {
  if (finished) return;
  if (input.value.length > 0) startTimer();
  updateTextDisplay(input.value);
  updateMetrics();

  if (input.value.length === sessionText.length) {
    finishSession("Passage complete. Take a moment to review your accuracy.");
  }
});

durationSelect.addEventListener("change", () => {
  sessionSeconds = Number(durationSelect.value);
  resetSession();
});

sampleMode.addEventListener("click", () => {
  sampleMode.classList.add("active");
  customMode.classList.remove("active");
  sampleMode.setAttribute("aria-pressed", "true");
  customMode.setAttribute("aria-pressed", "false");
  customPanel.hidden = true;
  setSessionText(sampleText);
});

customMode.addEventListener("click", () => {
  customMode.classList.add("active");
  sampleMode.classList.remove("active");
  customMode.setAttribute("aria-pressed", "true");
  sampleMode.setAttribute("aria-pressed", "false");
  customPanel.hidden = false;
  customText.focus();
});

customText.addEventListener("input", () => {
  characterCount.textContent = `${customText.value.length.toLocaleString()} / 1,200`;
});

applyTextButton.addEventListener("click", () => {
  if (setSessionText(customText.value)) {
    hint.textContent = "Your text is ready. Start whenever you are.";
  }
});

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const nextTheme = theme === "dark" ? "light" : "dark";
  themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
  themeToggle.title = `Switch to ${nextTheme} theme`;
  try {
    localStorage.setItem("keyrivo-theme", theme);
  } catch {
    // The theme still works for this visit when storage is unavailable.
  }
  themeIcon.innerHTML = theme === "dark"
    ? '<path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z"/>'
    : '<path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.64 5.64l1.42 1.42m9.88 9.88 1.42 1.42m0-12.72-1.42 1.42m-9.88 9.88-1.42-1.42M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/>';
}

function getSavedTheme() {
  try {
    return localStorage.getItem("keyrivo-theme");
  } catch {
    return null;
  }
}

const preferredTheme = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
setTheme(getSavedTheme() || preferredTheme);
themeToggle.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});
resetButton.addEventListener("click", resetSession);

input.maxLength = sessionText.length;
timeValue.textContent = String(sessionSeconds);
buildTextDisplay();
updateMetrics();