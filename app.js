const WORDS_POOL = [
  "Mela", "Treno", "Nuvola", "Chitarra", "Orologio", "Montagna", "Specchio", "Lampada",
  "Finestra", "Giardino", "Oceano", "Castello", "Farfalla", "Tappeto", "Bussola", "Vulcano",
  "Cuscino", "Ombrello", "Stella", "Ponte", "Foresta", "Deserto", "Sabbia", "Fulmine",
  "Ancora", "Violino", "Pianeta", "Cassetto", "Martello", "Smeraldo", "Balena", "Aquila",
  "Torre", "Sentiero", "Cristallo", "Fiamma", "Ghiaccio", "Vento", "Radice", "Foglia",
  "Miele", "Argento", "Corallo", "Labirinto", "Mosaico", "Lanterna", "Scudo", "Spada",
  "Corona", "Pergamena", "Clessidra", "Telescopio", "Piuma", "Inchiostro", "Bilancia", "Chiave"
];

let currentRound = 1;
let totalScore = 0;
let targetSequence = [];
let userSequence = [];
let startTime = 0;
let timerInterval = null;

// Elementi DOM
const screens = {
  start: document.getElementById('start-screen'),
  memorize: document.getElementById('memorize-screen'),
  recall: document.getElementById('recall-screen'),
  result: document.getElementById('result-screen')
};

const wordFlash = document.getElementById('word-flash');
const progressDots = document.getElementById('progress-dots');
const wordButtonsContainer = document.getElementById('word-buttons');
const stepCounter = document.getElementById('step-counter');
const timerDisplay = document.getElementById('timer-display');

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function startRound() {
  userSequence = [];
  targetSequence = shuffle(WORDS_POOL).slice(0, 5);
  
  showScreen('memorize');
  renderDots(0);

  // Mostra le 5 parole una dopo l'altra
  for (let i = 0; i < targetSequence.length; i++) {
    renderDots(i + 1);
    wordFlash.textContent = targetSequence[i];
    await sleep(1100); // Parola visibile per 1.1 secondi
    wordFlash.textContent = "";
    await sleep(250);  // Breve pausa tra una parola e l'altra
  }

  startRecallPhase();
}

function renderDots(activeCount) {
  progressDots.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const dot = document.createElement('div');
    dot.className = 'dot' + (i < activeCount ? ' active' : '');
    progressDots.appendChild(dot);
  }
}

function startRecallPhase() {
  showScreen('recall');
  stepCounter.textContent = '0';
  wordButtonsContainer.innerHTML = '';

  const shuffledChoices = shuffle(targetSequence);

  shuffledChoices.forEach(word => {
    const btn = document.createElement('button');
    btn.className = 'btn word-btn';
    btn.textContent = word;
    btn.addEventListener('click', () => handleWordClick(word, btn));
    wordButtonsContainer.appendChild(btn);
  });

  startTime = performance.now();
  timerInterval = setInterval(() => {
    const elapsed = (performance.now() - startTime) / 1000;
    timerDisplay.textContent = `${elapsed.toFixed(1)}s`;
  }, 100);
}

function handleWordClick(word, btnElement) {
  btnElement.disabled = true;
  userSequence.push(word);
  stepCounter.textContent = userSequence.length;

  if (userSequence.length === 5) {
    clearInterval(timerInterval);
    const totalTime = (performance.now() - startTime) / 1000;
    endRound(totalTime);
  }
}

function endRound(timeSeconds) {
  let correctCount = 0;
  let reviewHTML = '<strong>Riepilogo ordine:</strong><br>';

  for (let i = 0; i < 5; i++) {
    const isMatch = targetSequence[i] === userSequence[i];
    if (isMatch) {
      correctCount++;
      reviewHTML += `${i + 1}. <span class="badge-ok">${targetSequence[i]}</span><br>`;
    } else {
      reviewHTML += `${i + 1}. <span class="badge-err">${userSequence[i]}</span> → era <strong>${targetSequence[i]}</strong><br>`;
    }
  }

  // Calcolo punteggio: 100 pt per parola corretta + bonus velocità se tutte giuste
  let roundScore = correctCount * 100;
  if (correctCount === 5) {
    const speedBonus = Math.max(0, Math.round(600 / timeSeconds));
    roundScore += speedBonus;
  }

  totalScore += roundScore;

  // Aggiorna UI
  document.getElementById('total-score-display').textContent = totalScore;
  document.getElementById('result-title').textContent = 
    correctCount === 5 ? 'Perfetto!' : correctCount >= 3 ? 'Buon tentativo!' : 'Riprova!';
  document.getElementById('correct-count').textContent = `${correctCount}/5`;
  document.getElementById('time-taken').textContent = `${timeSeconds.toFixed(2)}s`;
  document.getElementById('round-score').textContent = roundScore;
  document.getElementById('sequence-review').innerHTML = reviewHTML;

  showScreen('result');
}

// Event Listeners
document.getElementById('start-btn').addEventListener('click', startRound);
document.getElementById('next-btn').addEventListener('click', () => {
  currentRound++;
  document.getElementById('round-display').textContent = currentRound;
  startRound();
});

// Registrazione Service Worker per PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .catch(err => console.error('Errore Service Worker:', err));
  });
}