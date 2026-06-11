const OpenAI = require("openai");

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

async function generateLearningData(text, metadata = {}) {
  const trimmed = text.slice(0, 30000);

  if (!openai) {
    return createLocalLearningData(trimmed, metadata);
  }

  const prompt = [
    "You are StudySnap, a production learning analytics engine.",
    "Return only valid JSON. Do not wrap the response in markdown.",
    "Generate concise but useful study material from the uploaded content.",
    "Schema:",
    "{",
    '  "summary": "short summary",',
    '  "detailed_summary": "multi-paragraph detailed summary",',
    '  "flashcards": [{"question":"", "answer":"", "topic":""}],',
    '  "quiz": [{"question":"", "options":["A","B","C","D"], "answer":"A", "topic":"", "explanation":""}],',
    '  "important_concepts": ["concept"],',
    '  "weak_topics": [{"topic":"", "reason":"", "score":0}],',
    '  "revision_plan": [{"day":"Day 1", "tasks":["task"]}],',
    '  "readiness_score": 0',
    "}",
    "Make 8 flashcards and 6 MCQs when enough content exists.",
    `File name: ${metadata.fileName || "upload"}`,
    "Content:",
    trimmed
  ].join("\n");

  const response = await openai.chat.completions.create({
    model,
    temperature: 0.25,
    messages: [
      {
        role: "system",
        content: "You create structured JSON learning resources for students. Always respond with parseable JSON."
      },
      { role: "user", content: prompt }
    ],
    response_format: { type: "json_object" }
  });

  const content = response.choices[0]?.message?.content || "{}";
  return normalizeLearningData(JSON.parse(content));
}

async function answerTutorQuestion({ message, context, history }) {
  if (!openai) {
    return localTutorAnswer(message, context);
  }

  const shortHistory = history
    .slice(-8)
    .map((item) => ({
      role: item.role === "assistant" ? "assistant" : "user",
      content: String(item.content || "").slice(0, 1200)
    }));

  const response = await openai.chat.completions.create({
    model,
    temperature: 0.45,
    messages: [
      {
        role: "system",
        content:
          "You are StudySnap Tutor, a friendly teacher. Explain clearly, use the uploaded context when available, ask a quick check question when helpful, and never invent facts outside the provided material."
      },
      {
        role: "user",
        content: `Uploaded study context:\n${String(context || "").slice(0, 12000) || "No uploaded context yet."}`
      },
      ...shortHistory,
      { role: "user", content: message }
    ]
  });

  return response.choices[0]?.message?.content || "I could not generate a response. Please try again.";
}

function normalizeLearningData(data) {
  return {
    summary: String(data.summary || ""),
    detailed_summary: String(data.detailed_summary || data.summary || ""),
    flashcards: Array.isArray(data.flashcards) ? data.flashcards.slice(0, 12) : [],
    quiz: Array.isArray(data.quiz) ? data.quiz.slice(0, 10) : [],
    important_concepts: Array.isArray(data.important_concepts) ? data.important_concepts.slice(0, 12) : [],
    weak_topics: Array.isArray(data.weak_topics) ? data.weak_topics.slice(0, 8) : [],
    revision_plan: Array.isArray(data.revision_plan) ? data.revision_plan.slice(0, 10) : [],
    readiness_score: clampScore(data.readiness_score)
  };
}

function createLocalLearningData(text) {
  const sentences = text.match(/[^.!?\n]+[.!?]?/g) || [text];
  const cleanSentences = sentences.map((sentence) => sentence.trim()).filter(Boolean);
  const concepts = extractConcepts(text);
  const flashcards = concepts.slice(0, 8).map((topic, index) => ({
    question: `What should you remember about ${topic}?`,
    answer: cleanSentences[index % cleanSentences.length] || `${topic} is an important concept in this material.`,
    topic
  }));

  const quiz = concepts.slice(0, 6).map((topic, index) => ({
    question: `Which statement best connects to ${topic}?`,
    options: [
      cleanSentences[index % cleanSentences.length]?.slice(0, 120) || `${topic} is central to the topic.`,
      "It is unrelated to the uploaded material.",
      "It only appears in the conclusion and has no importance.",
      "It is a formatting instruction rather than a learning concept."
    ],
    answer: cleanSentences[index % cleanSentences.length]?.slice(0, 120) || `${topic} is central to the topic.`,
    topic,
    explanation: `The uploaded material repeatedly references ${topic}, so it is likely testable.`
  }));

  const weak_topics = concepts.slice(-3).map((topic, index) => ({
    topic,
    reason: "Needs review because it appears less frequently or later in the material.",
    score: 45 + index * 8
  }));

  return normalizeLearningData({
    summary: cleanSentences.slice(0, 3).join(" "),
    detailed_summary: cleanSentences.slice(0, 9).join(" "),
    flashcards,
    quiz,
    important_concepts: concepts.slice(0, 10),
    weak_topics,
    revision_plan: [
      { day: "Day 1", tasks: ["Read the short summary", "Review the first half of flashcards"] },
      { day: "Day 2", tasks: ["Attempt the quiz", "Mark low-confidence answers"] },
      { day: "Day 3", tasks: ["Revise weak topics", "Retake incorrect questions"] }
    ],
    readiness_score: Math.min(88, 55 + concepts.length * 3)
  });
}

function extractConcepts(text) {
  const stopWords = new Set([
    "about", "after", "again", "also", "because", "before", "between", "could", "every",
    "from", "have", "into", "more", "most", "other", "should", "study", "their", "there",
    "these", "this", "through", "when", "where", "which", "while", "with", "would"
  ]);

  const counts = {};
  String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 4 && !stopWords.has(word))
    .forEach((word) => {
      counts[word] = (counts[word] || 0) + 1;
    });

  const concepts = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([word]) => toTitle(word));

  return concepts.length ? concepts : ["Core Concept", "Definition", "Application"];
}

function localTutorAnswer(message, context) {
  const concepts = extractConcepts(context || message).slice(0, 4).join(", ");
  return [
    "I can help with that. I am running in local fallback mode because no OpenAI API key is configured.",
    concepts ? `The most relevant ideas I can see are: ${concepts}.` : "",
    "Try asking for a definition, a simpler explanation, or a practice question from the uploaded material."
  ].filter(Boolean).join(" ");
}

function toTitle(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function clampScore(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(100, Math.round(number)));
}

module.exports = { generateLearningData, answerTutorQuestion };
