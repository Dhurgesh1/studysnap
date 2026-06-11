const state = {
  learningData: null,
  extractedContext: "",
  cardIndex: 0,
  cardFlipped: false,
  quizIndex: 0,
  selectedAnswer: "",
  confidence: "medium",
  correct: 0,
  answered: 0,
  missedTopics: {},
  chatHistory: []
};

const elements = {
  uploadForm: document.getElementById("uploadForm"),
  fileInput: document.getElementById("fileInput"),
  fileName: document.getElementById("fileName"),
  uploadStatus: document.getElementById("uploadStatus"),
  shortSummary: document.getElementById("shortSummary"),
  detailedSummary: document.getElementById("detailedSummary"),
  conceptList: document.getElementById("conceptList"),
  readinessScore: document.getElementById("readinessScore"),
  sideScore: document.getElementById("sideScore"),
  flashcardCount: document.getElementById("flashcardCount"),
  weakTopicCount: document.getElementById("weakTopicCount"),
  accuracyScore: document.getElementById("accuracyScore"),
  flashcard: document.getElementById("flashcard"),
  cardSide: document.getElementById("cardSide"),
  cardText: document.getElementById("cardText"),
  cardTopic: document.getElementById("cardTopic"),
  prevCard: document.getElementById("prevCard"),
  nextCard: document.getElementById("nextCard"),
  quizProgress: document.getElementById("quizProgress"),
  quizQuestion: document.getElementById("quizQuestion"),
  quizOptions: document.getElementById("quizOptions"),
  submitAnswer: document.getElementById("submitAnswer"),
  nextQuestion: document.getElementById("nextQuestion"),
  quizFeedback: document.getElementById("quizFeedback"),
  weakTopics: document.getElementById("weakTopics"),
  revisionPlan: document.getElementById("revisionPlan"),
  chatForm: document.getElementById("chatForm"),
  chatInput: document.getElementById("chatInput"),
  chatLog: document.getElementById("chatLog"),
  copySummary: document.getElementById("copySummary"),
  refreshHistory: document.getElementById("refreshHistory"),
  historyList: document.getElementById("historyList"),
  apiMode: document.getElementById("apiMode")
};

elements.fileInput.addEventListener("change", () => {
  elements.fileName.textContent = elements.fileInput.files[0]?.name || "No file selected";
});

elements.uploadForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const file = elements.fileInput.files[0];
  if (!file) {
    setStatus("Choose a file before analyzing.", true);
    return;
  }

  const body = new FormData();
  body.append("file", file);

  setStatus("Uploading and extracting text...");
  setBusy(elements.uploadForm, true);

  try {
    const response = await fetch("/upload", { method: "POST", body });
    const data = await parseResponse(response);

    state.learningData = data;
    state.extractedContext = `${data.summary || ""}\n\n${data.detailed_summary || ""}\n\n${data.extracted_text_preview || ""}`;
    state.cardIndex = 0;
    state.cardFlipped = false;
    state.quizIndex = 0;
    state.correct = 0;
    state.answered = 0;
    state.missedTopics = {};

    renderLearningData();
    setStatus(`Analyzed ${data.file_name}. Your study workspace is ready.`);
    loadHistory();
  } catch (error) {
    setStatus(error.message, true);
  } finally {
    setBusy(elements.uploadForm, false);
  }
});

elements.flashcard.addEventListener("click", () => {
  state.cardFlipped = !state.cardFlipped;
  renderFlashcard();
});

elements.prevCard.addEventListener("click", () => moveCard(-1));
elements.nextCard.addEventListener("click", () => moveCard(1));
elements.submitAnswer.addEventListener("click", checkAnswer);
elements.nextQuestion.addEventListener("click", nextQuestion);
elements.copySummary.addEventListener("click", copySummary);
elements.refreshHistory.addEventListener("click", loadHistory);

document.querySelectorAll("[data-confidence]").forEach((button) => {
  button.addEventListener("click", () => {
    state.confidence = button.dataset.confidence;
    document.querySelectorAll("[data-confidence]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
  });
});

elements.chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = elements.chatInput.value.trim();
  if (!message) return;

  elements.chatInput.value = "";
  addMessage("user", message);
  state.chatHistory.push({ role: "user", content: message });
  addMessage("assistant", "Thinking...");

  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        context: state.extractedContext,
        history: state.chatHistory
      })
    });
    const data = await parseResponse(response);
    replaceLastAssistantMessage(data.answer);
    state.chatHistory.push({ role: "assistant", content: data.answer });
  } catch (error) {
    replaceLastAssistantMessage(error.message);
  }
});

function renderLearningData() {
  const data = state.learningData || {};

  elements.shortSummary.textContent = data.summary || "No summary returned.";
  elements.shortSummary.classList.remove("empty");
  elements.detailedSummary.textContent = data.detailed_summary || data.summary || "";

  renderChips(elements.conceptList, data.important_concepts || []);
  renderWeakTopics();
  renderRevisionPlan();
  renderFlashcard();
  renderQuiz();
  renderMetrics();
}

function renderMetrics() {
  const data = state.learningData || {};
  const score = Number(data.readiness_score || 0);
  const flashcards = data.flashcards || [];
  const weakTopics = getCombinedWeakTopics();
  const accuracy = state.answered ? Math.round((state.correct / state.answered) * 100) : 0;

  elements.readinessScore.textContent = `${score}%`;
  elements.sideScore.textContent = `${score}%`;
  elements.flashcardCount.textContent = flashcards.length;
  elements.weakTopicCount.textContent = weakTopics.length;
  elements.accuracyScore.textContent = `${accuracy}%`;
}

function renderChips(container, values) {
  container.innerHTML = "";

  if (!values.length) {
    container.innerHTML = '<span class="empty">No concepts yet.</span>';
    return;
  }

  values.forEach((value) => {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = value;
    container.appendChild(chip);
  });
}

function renderFlashcard() {
  const cards = state.learningData?.flashcards || [];

  if (!cards.length) {
    elements.cardSide.textContent = "Question";
    elements.cardText.textContent = "Upload material to create flashcards.";
    elements.cardTopic.textContent = "";
    return;
  }

  const card = cards[state.cardIndex];
  elements.cardSide.textContent = state.cardFlipped ? "Answer" : "Question";
  elements.cardText.textContent = state.cardFlipped ? card.answer : card.question;
  elements.cardTopic.textContent = `${state.cardIndex + 1} of ${cards.length}${card.topic ? ` • ${card.topic}` : ""}`;
}

function moveCard(direction) {
  const cards = state.learningData?.flashcards || [];
  if (!cards.length) return;

  state.cardIndex = (state.cardIndex + direction + cards.length) % cards.length;
  state.cardFlipped = false;
  renderFlashcard();
}

function renderQuiz() {
  const quiz = state.learningData?.quiz || [];

  if (!quiz.length) {
    elements.quizProgress.textContent = "0 / 0";
    elements.quizQuestion.textContent = "Upload material to start a quiz.";
    elements.quizOptions.innerHTML = "";
    return;
  }

  const item = quiz[state.quizIndex];
  elements.quizProgress.textContent = `${state.quizIndex + 1} / ${quiz.length}`;
  elements.quizQuestion.textContent = item.question;
  elements.quizFeedback.textContent = "";
  state.selectedAnswer = "";

  elements.quizOptions.innerHTML = "";
  item.options.forEach((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = option;
    button.addEventListener("click", () => {
      state.selectedAnswer = option;
      [...elements.quizOptions.children].forEach((child) => child.classList.remove("selected"));
      button.classList.add("selected");
    });
    elements.quizOptions.appendChild(button);
  });
}

function checkAnswer() {
  const quiz = state.learningData?.quiz || [];
  const item = quiz[state.quizIndex];
  if (!item) return;

  if (!state.selectedAnswer) {
    elements.quizFeedback.textContent = "Choose an answer first.";
    return;
  }

  const isCorrect = normalizeAnswer(state.selectedAnswer) === normalizeAnswer(item.answer);
  state.answered += 1;
  if (isCorrect) {
    state.correct += 1;
  }

  if (!isCorrect || state.confidence === "low") {
    const topic = item.topic || "Mixed topic";
    state.missedTopics[topic] = (state.missedTopics[topic] || 0) + 1;
  }

  elements.quizFeedback.textContent = isCorrect
    ? `Correct. ${item.explanation || ""}`
    : `Review this topic. Correct answer: ${item.answer}. ${item.explanation || ""}`;

  renderWeakTopics();
  renderMetrics();
}

function nextQuestion() {
  const quiz = state.learningData?.quiz || [];
  if (!quiz.length) return;

  state.quizIndex = (state.quizIndex + 1) % quiz.length;
  renderQuiz();
}

function renderWeakTopics() {
  const topics = getCombinedWeakTopics();
  elements.weakTopics.innerHTML = "";

  if (!topics.length) {
    elements.weakTopics.innerHTML = '<p class="empty">Weak topics will appear after upload or quiz attempts.</p>';
    return;
  }

  topics.forEach((topic) => {
    const row = document.createElement("div");
    row.className = "weak-row";
    const score = Number(topic.score || 50);
    row.innerHTML = `
      <div>
        <strong>${escapeHtml(topic.topic)}</strong>
        <span>${escapeHtml(topic.reason || "Needs more revision.")}</span>
      </div>
      <meter min="0" max="100" low="45" high="75" optimum="100" value="${score}"></meter>
    `;
    elements.weakTopics.appendChild(row);
  });
}

function renderRevisionPlan() {
  const plan = state.learningData?.revision_plan || [];
  elements.revisionPlan.innerHTML = "";

  if (!plan.length) {
    elements.revisionPlan.innerHTML = '<li class="empty">Your revision plan will appear after analysis.</li>';
    return;
  }

  plan.forEach((item) => {
    const li = document.createElement("li");
    const tasks = Array.isArray(item.tasks) ? item.tasks.join(", ") : item.tasks || "";
    li.innerHTML = `<strong>${escapeHtml(item.day || "Study block")}</strong><span>${escapeHtml(tasks)}</span>`;
    elements.revisionPlan.appendChild(li);
  });
}

function getCombinedWeakTopics() {
  const aiTopics = state.learningData?.weak_topics || [];
  const quizTopics = Object.entries(state.missedTopics).map(([topic, misses]) => ({
    topic,
    reason: `${misses} missed or low-confidence quiz response${misses > 1 ? "s" : ""}.`,
    score: Math.max(20, 70 - misses * 15)
  }));

  const byTopic = new Map();
  [...quizTopics, ...aiTopics].forEach((item) => {
    if (!byTopic.has(item.topic)) byTopic.set(item.topic, item);
  });
  return [...byTopic.values()];
}

async function copySummary() {
  const text = elements.shortSummary.textContent;
  await navigator.clipboard.writeText(text);
  elements.copySummary.classList.add("copied");
  setTimeout(() => elements.copySummary.classList.remove("copied"), 900);
}

async function loadHistory() {
  try {
    const response = await fetch("/history");
    const data = await parseResponse(response);
    renderHistory(data.history || []);
  } catch (error) {
    elements.historyList.innerHTML = `<p class="empty">${escapeHtml(error.message)}</p>`;
  }
}

function renderHistory(records) {
  elements.historyList.innerHTML = "";

  if (!records.length) {
    elements.historyList.innerHTML = '<p class="empty">No uploads yet.</p>';
    return;
  }

  records.slice(0, 6).forEach((record) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "history-item";
    const score = record.result?.readiness_score ?? 0;
    item.innerHTML = `
      <span>${escapeHtml(record.file_name || "Study material")}</span>
      <strong>${score}%</strong>
      <small>${new Date(record.created_at).toLocaleString()}</small>
    `;
    item.addEventListener("click", () => {
      state.learningData = record.result;
      state.extractedContext = `${record.result?.summary || ""}\n\n${record.result?.detailed_summary || ""}`;
      state.cardIndex = 0;
      state.quizIndex = 0;
      renderLearningData();
    });
    elements.historyList.appendChild(item);
  });
}

function addMessage(role, content) {
  const message = document.createElement("div");
  message.className = `message ${role}`;
  message.textContent = content;
  elements.chatLog.appendChild(message);
  elements.chatLog.scrollTop = elements.chatLog.scrollHeight;
}

function replaceLastAssistantMessage(content) {
  const messages = elements.chatLog.querySelectorAll(".message.assistant");
  messages[messages.length - 1].textContent = content;
}

async function parseResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Request failed.");
  }
  return data;
}

function setStatus(message, isError = false) {
  elements.uploadStatus.textContent = message;
  elements.uploadStatus.classList.toggle("error", isError);
}

function setBusy(form, busy) {
  form.querySelectorAll("button,input").forEach((item) => {
    item.disabled = busy;
  });
}

function normalizeAnswer(value) {
  return String(value || "").trim().toLowerCase();
}

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

loadHistory();
document.querySelector('[data-confidence="medium"]').classList.add("active");
