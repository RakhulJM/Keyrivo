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

let startedAt = null;
let intervalId = null;
let timeLeft = 60;
let finished = false;

function renderText(typed = "") {
  display.replaceChildren();
  [...sampleText].forEach((character, index) => {
    const span = document.createElement("span");
    span.className = "char";
    span.textContent = character;
    if (index < typed.length) span.classList.add(typed[index] === character ? "correct" : "incorrect");
    else if (index === typed.length && !finished) span.classList.add("current");
    display.appendChild(span);
  });
}

function updateMetrics() {
  const typed = input.value;
  let correct = 0;
  [...typed].forEach((character, index) => { if (character === sampleText[index]) correct += 1; });
  const accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 100;
  const elapsedMinutes = startedAt ? Math.max((Date.now() - startedAt) / 60000, 1 / 60) : 1;
  wpmValue.textContent = String(Math.round((correct / 5) / elapsedMinutes));
  accuracyValue.textContent = String(accuracy);
}

function finishSession() {
  finished = true;
  clearInterval(intervalId);
  input.disabled = true;
  hint.textContent = "Session complete. Take a moment to review your accuracy.";
  renderText(input.value);
}

function startTimer() {
  if (startedAt) return;
  startedAt = Date.now();
  hint.textContent = "You're in the flow. Keep going.";
  intervalId = setInterval(() => {
    timeLeft -= 1;
    timeValue.textContent = String(timeLeft);
    if (timeLeft <= 0) finishSession();
  }, 1000);
}

input.addEventListener("input", () => {
  if (finished) return;
  if (input.value.length) startTimer();
  renderText(input.value);
  updateMetrics();
  if (input.value.length >= sampleText.length) finishSession();
});

function resetSession() {
  clearInterval(intervalId);
  startedAt = null;
  intervalId = null;
  timeLeft = 60;
  finished = false;
  input.disabled = false;
  input.value = "";
  timeValue.textContent = "60";
  hint.textContent = "The session begins when you start typing.";
  renderText();
  updateMetrics();
  input.focus();
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("keyrivo-theme", theme);
  themeIcon.innerHTML = theme === "dark"
    ? '<path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z"/>'
    : '<path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.64 5.64l1.42 1.42m9.88 9.88 1.42 1.42m0-12.72-1.42 1.42m-9.88 9.88-1.42 1.42M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/>';
}

const savedTheme = localStorage.getItem("keyrivo-theme");
const preferredTheme = window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
setTheme(savedTheme || preferredTheme);
themeToggle.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

renderText();
updateMetrics();