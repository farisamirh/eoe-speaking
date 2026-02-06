let recognition;
let transcript = "";
let timeLeft = 60;

const topics = {
  "Hometown": {
    question: "Do you like your hometown?",
    hint: "Talk about its location, culture, or your favorite places."
  },
  "Study": {
    question: "What subject are you studying?",
    hint: "Mention your favorite topics, why you chose it, and any interesting aspects."
  },
  "Free Time": {
    question: "What do you usually do in your free time?",
    hint: "Talk about hobbies, sports, reading, or social activities."
  },
  "Music": {
    question: "What kind of music do you enjoy?",
    hint: "Mention genres, artists, concerts, or when you listen to music."
  },
  "Food": {
    question: "What is your favourite food?",
    hint: "Describe the taste, where you eat it, or why you like it."
  },
  "Technology": {
    question: "How often do you use your phone?",
    hint: "Talk about apps, social media, or reasons for using technology."
  },
  "Friends": {
    question: "Do you spend a lot of time with your friends?",
    hint: "Mention activities, frequency, and why it's important."
  },
  "Travel": {
    question: "Do you like travelling?",
    hint: "Talk about places you've been, dream destinations, or experiences."
  }
};

const quotes = [
  "You're improving every time you speak.",
  "Mistakes are part of fluency.",
  "Confidence matters more than perfection.",
  "IELTS rewards communication, not perfection.",
  "You're building real speaking confidence."
];

const topicSelect = document.getElementById("topicSelect");
const questionEl = document.getElementById("question");
const hintEl = document.getElementById("hint");
const startBtn = document.getElementById("startBtn");
const retryBtn = document.getElementById("retryBtn");
const timerEl = document.getElementById("timer");
const resultEl = document.getElementById("result");

/* Populate topic selector */
Object.keys(topics).forEach(topic => {
  const opt = document.createElement("option");
  opt.value = topic;
  opt.textContent = topic;
  topicSelect.appendChild(opt);
});

/* Smooth question + hint change */
function updateQuestion() {
  questionEl.style.opacity = 0;
  hintEl.style.opacity = 0;
  setTimeout(() => {
    const t = topics[topicSelect.value];
    questionEl.textContent = t.question;
    hintEl.textContent = `Hint: ${t.hint}`;
    questionEl.style.opacity = 1;
    hintEl.style.opacity = 1;
  }, 200);
}

topicSelect.addEventListener("change", updateQuestion);
updateQuestion();

/* Start recording */
startBtn.onclick = () => {
  startBtn.disabled = true;
  retryBtn.classList.add("hidden");
  transcript = "";
  timeLeft = 60;
  resultEl.classList.add("hidden");

  recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.continuous = true;
  recognition.lang = "en-US";

  recognition.onresult = e => {
    transcript = "";
    for (let i = 0; i < e.results.length; i++) {
      transcript += e.results[i][0].transcript + " ";
    }
  };

  recognition.start();

  const interval = setInterval(() => {
    timerEl.textContent = `⏱ ${timeLeft}s`;
    timeLeft--;

    if (timeLeft < 0) {
      clearInterval(interval);
      recognition.stop();
      analyseSpeech(transcript);
    }
  }, 1000);
};

/* Analyse transcript */
function analyseSpeech(text) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const fillers = text.match(/\b(um|uh|erm|like)\b/gi) || [];
  const sentences = text.split(/[.!?]/).filter(s => s.trim());

  let grammarNotes = [];
  let highlighted = "";

  sentences.forEach(s => {
    const count = s.split(/\s+/).length;
    let bad = false;

    if (count < 5) { grammarNotes.push("Sentence fragment detected."); bad = true; }
    if (count > 30) { grammarNotes.push("Run-on sentence detected."); bad = true; }
    if ((s.match(/\b(and|so)\b/gi) || []).length > 4) { grammarNotes.push("Overuse of simple connectors (and / so)."); bad = true; }

    highlighted += bad ? `<span class="bad">${s}.</span> ` : `${s}. `;
  });

  const fluency = words.length < 90 || fillers.length > 10 ? "Basic" : words.length < 140 ? "Good" : "Strong";
  const grammar = grammarNotes.length > 4 ? "Basic Grammar Control" : grammarNotes.length > 2 ? "Fair Grammar Control" : "Good Grammar Control";
  const quote = quotes[Math.floor(Math.random() * quotes.length)];

  resultEl.innerHTML = `
    <strong>Results (60 seconds)</strong><br><br>
    Words: ${words.length}<br>
    Fillers: ${fillers.length}<br><br>
    <strong>Fluency:</strong> ${fluency}<br>
    <strong>Grammar:</strong> ${grammar}<br><br>
    <strong>Grammar Issues:</strong>
    <ul>${[...new Set(grammarNotes)].map(n => `<li>${n}</li>`).join("") || "<li>No major issues detected</li>"}</ul>
    <strong>Transcript:</strong><br>${highlighted || "No speech detected."}
    <div class="quote">✨ ${quote}</div>
  `;

  resultEl.classList.remove("hidden");
  startBtn.disabled = false;
  retryBtn.classList.remove("hidden");
  timerEl.textContent = "Done";
}

/* Retry button */
retryBtn.onclick = () => {
  transcript = "";
  resultEl.classList.add("hidden");
  retryBtn.classList.add("hidden");
  timerEl.textContent = "Ready";
};
