// CONFIG - Update with your Apps Script URL
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzWRu604NorZ-yCT43Cis9oBAp4-butKGrLCAtrUF8i6K1Q02ClZgQ-1zMjC3ygIs8i/exec';

// DOM Elements
const landingPage = document.getElementById('landingPage');
const questionPage = document.getElementById('questionPage');
const successPage = document.getElementById('successPage');
const quizPage = document.getElementById('quizPage');
const resultPage = document.getElementById('resultPage');
const leaderboardPage = document.getElementById('leaderboardPage');
const playerNameInput = document.getElementById('playerName');
const openBtn = document.getElementById('openBtn');
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const hintText = document.getElementById('hintText');
const heartsContainer = document.getElementById('heartsContainer');
const confettiContainer = document.getElementById('confetti');
const navLinks = document.querySelectorAll('.nav-link');

// State
let playerName = '';
let currentQuestionIndex = 0;
let quizScore = 0;
let escapeCount = 0;
let messageIndex = 0;

// Quiz Questions
const quizQuestions = [
    {
        question: "What's the most romantic thing you'd do on Valentine's Day? 💕", options: [
            { text: "Cook a candlelit dinner at home 🕯️", points: 30 },
            { text: "Write a love letter with 100 reasons I love you 💌", points: 25 },
            { text: "Plan a surprise trip somewhere special ✈️", points: 35 },
            { text: "Netflix and cuddles... classic! 📺", points: 20 }
        ]
    },
    {
        question: "Your partner is sad. What's your move? 🥺", options: [
            { text: "Bring their favorite snacks and comfort show 🍫", points: 25 },
            { text: "Give them a long, warm hug 🤗", points: 35 },
            { text: "Crack jokes until they laugh 😂", points: 20 },
            { text: "Help them solve what's bothering them 💪", points: 30 }
        ]
    },
    {
        question: "How would you describe your love language? 💖", options: [
            { text: "Words of affirmation 🗣️", points: 25 },
            { text: "Physical touch - Hugs, kisses 🤝", points: 30 },
            { text: "Quality time together ⏰", points: 35 },
            { text: "Gift giving 🎁", points: 25 }
        ]
    },
    {
        question: "Your ideal Valentine's Day outfit? 👗", options: [
            { text: "Fancy dress/suit - Looking hot! 🔥", points: 30 },
            { text: "Matching couple outfits 🧀", points: 35 },
            { text: "Comfy PJs 😴", points: 25 },
            { text: "Red everything! ❤️", points: 20 }
        ]
    },
    {
        question: "What's your confession style? 😍", options: [
            { text: "Shy and subtle hints 😊", points: 20 },
            { text: "Bold and direct 💥", points: 30 },
            { text: "Creative flash mob style 🎬", points: 35 },
            { text: "Heartfelt handwritten letter 📝", points: 25 }
        ]
    }
];

const sassyMessages = [
    "Are you sure about that? 🤨", "Come on, try again! 😏", "The No button is shy... 🙈",
    "Oops! No ran away! 🏃‍♂️", "No is playing hard to get! 💃", "That button has issues! 😂",
    "Maybe just click Yes? 🥺", "No is not an option! 😤", "The universe wants Yes! ✨",
    "Even the button knows! 💕", "Give up! Just say Yes! 😘", "So cute when you try! 🥰",
    "Almost got it! (Not really) 😜", "No joined witness protection! 🕵️", "Admit it, say Yes! 💖"
];

const resultMessages = [
    { min: 0, max: 80, icon: "💔", title: "Love Novice", message: "You're just starting your love journey! 💪" },
    { min: 81, max: 120, icon: "💕", title: "Hopeless Romantic", message: "Great potential! Heart's in the right place 🥰" },
    { min: 121, max: 150, icon: "💖", title: "Love Expert", message: "You really know how to love! 😍" },
    { min: 151, max: 200, icon: "👑", title: "Love Champion!", message: "You're a certified love legend! 🏆✨" }
];

// Floating Hearts
function createFloatingHearts() {
    const hearts = ['💕', '💖', '💗', '💓', '💝', '❤️', '💘', '💞'];
    setInterval(() => {
        const heart = document.createElement('div');
        heart.className = 'floating-heart';
        heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
        heart.style.left = Math.random() * 100 + 'vw';
        heart.style.fontSize = (Math.random() * 20 + 15) + 'px';
        heart.style.animationDuration = (Math.random() * 4 + 6) + 's';
        heartsContainer.appendChild(heart);
        setTimeout(() => heart.remove(), 10000);
    }, 500);
}

// Confetti
function createConfetti() {
    const shapes = ['❤️', '💕', '💖', '✨', '🎉', '🎊', '💝'];
    for (let i = 0; i < 100; i++) {
        setTimeout(() => {
            const confetti = document.createElement('div');
            confetti.className = 'confetti-piece';
            confetti.textContent = shapes[Math.floor(Math.random() * shapes.length)];
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.fontSize = (Math.random() * 15 + 10) + 'px';
            confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
            confettiContainer.appendChild(confetti);
            setTimeout(() => confetti.remove(), 5000);
        }, i * 30);
    }
}

// Navigation
function showPage(page) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    page.classList.add('active');
    const section = page.dataset.section;
    navLinks.forEach(link => link.classList.toggle('active', link.dataset.page === section));
}

function navigateToSection(section) {
    if (section === 'home') showPage(landingPage);
    else if (section === 'quiz') {
        if (playerName) startQuiz();
        else { showPage(landingPage); alert('Please enter your name first! 💕'); }
    } else if (section === 'leaderboard') { showPage(leaderboardPage); loadLeaderboard(); }
}

// No Button Escape
function escapeNoButton(e) {
    e.preventDefault();
    escapeCount++;
    const card = document.querySelector('.question-card');
    const cardRect = card.getBoundingClientRect();
    const btnRect = noBtn.getBoundingClientRect();
    const maxX = cardRect.width - btnRect.width - 40;
    const maxY = cardRect.height - btnRect.height - 40;
    let newX = (Math.random() * maxX - maxX / 2) * (escapeCount > 5 ? 1.5 : 1);
    let newY = (Math.random() * maxY - maxY / 2) * (escapeCount > 5 ? 1.5 : 1);

    noBtn.style.transform = `translate(${newX}px, ${newY}px) rotate(${Math.random() * 30 - 15}deg)`;
    hintText.classList.remove('show');
    void hintText.offsetWidth;
    hintText.textContent = sassyMessages[messageIndex++ % sassyMessages.length];
    hintText.classList.add('show');
    if (navigator.vibrate) navigator.vibrate(50);
    yesBtn.style.transform = `scale(${Math.min(1 + escapeCount * 0.05, 1.5)})`;
    if (escapeCount > 8) noBtn.style.fontSize = `${Math.max(0.5, 1 - (escapeCount - 8) * 0.1)}rem`;
    if (escapeCount === 15) {
        noBtn.textContent = "Fine, Yes! 💕";
        noBtn.onclick = handleYesClick;
        noBtn.onmouseenter = null;
        noBtn.style.background = 'linear-gradient(135deg, #4caf50 0%, #8bc34a 100%)';
    }
}

function handleYesClick() {
    showPage(successPage);
    createConfetti();
    setTimeout(createConfetti, 1000);
}

// Quiz
function startQuiz() {
    currentQuestionIndex = 0;
    quizScore = 0;
    showPage(quizPage);
    showQuestion();
}

function showQuestion() {
    const q = quizQuestions[currentQuestionIndex];
    document.getElementById('quizQuestion').textContent = q.question;
    document.getElementById('progressFill').style.width = ((currentQuestionIndex + 1) / quizQuestions.length * 100) + '%';
    document.getElementById('progressText').textContent = `Question ${currentQuestionIndex + 1}/${quizQuestions.length}`;
    const opts = document.getElementById('quizOptions');
    opts.innerHTML = '';
    q.options.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option';
        btn.textContent = opt.text;
        btn.onclick = () => {
            quizScore += opt.points;
            opts.querySelectorAll('.quiz-option').forEach((o, j) => { o.classList.toggle('selected', i === j); o.disabled = true; });
            setTimeout(() => { if (++currentQuestionIndex < quizQuestions.length) showQuestion(); else showResult(); }, 800);
        };
        opts.appendChild(btn);
    });
}

function showResult() {
    showPage(resultPage);
    const result = resultMessages.find(r => quizScore >= r.min && quizScore <= r.max) || resultMessages[3];
    document.getElementById('resultIcon').textContent = result.icon;
    document.getElementById('resultTitle').textContent = result.title;
    document.getElementById('resultMessage').textContent = result.message;
    let curr = 0;
    const inc = Math.ceil(quizScore / 30);
    const anim = setInterval(() => {
        curr = Math.min(curr + inc, quizScore);
        document.getElementById('scoreValue').textContent = curr;
        if (curr >= quizScore) clearInterval(anim);
    }, 50);
    saveScore(playerName, quizScore);
}

// API
async function saveScore(name, score) {
    const scores = JSON.parse(localStorage.getItem('valentineScores') || '[]');
    scores.push({ name, score, date: new Date().toISOString() });
    localStorage.setItem('valentineScores', JSON.stringify(scores));
    if (APPS_SCRIPT_URL !== 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE') {
        try { await fetch(APPS_SCRIPT_URL, { method: 'POST', mode: 'no-cors', body: JSON.stringify({ action: 'saveScore', name, score }) }); }
        catch (e) { console.error(e); }
    }
}

let isLoadingLeaderboard = false;

async function loadLeaderboard() {
    if (isLoadingLeaderboard) return;
    isLoadingLeaderboard = true;

    const loading = document.getElementById('leaderboardLoading');
    const content = document.querySelector('.leaderboard-content');
    const empty = document.getElementById('leaderboardEmpty');
    const list = document.getElementById('leaderboardList');

    // Clear ALL previous content
    content.querySelectorAll('.leaderboard-table').forEach(t => t.remove());
    list.innerHTML = '';

    loading.style.display = 'block'; empty.style.display = 'none';
    let scores = JSON.parse(localStorage.getItem('valentineScores') || '[]');
    if (APPS_SCRIPT_URL !== 'YOUR_APPS_SCRIPT_WEB_APP_URL_HERE') {
        try { const r = await fetch(`${APPS_SCRIPT_URL}?action=getScores`); scores = (await r.json()).scores || scores; }
        catch (e) { console.error(e); }
    }
    loading.style.display = 'none';
    isLoadingLeaderboard = false;

    if (!scores.length) { empty.style.display = 'block'; return; }

    // Sort and limit to 10
    scores.sort((a, b) => b.score - a.score);
    const topScores = scores.slice(0, 10);
    const medals = ['🥇', '🥈', '🥉'];

    // Create table
    const table = document.createElement('table');
    table.className = 'leaderboard-table';
    table.innerHTML = `<thead><tr><th>Rank</th><th>Name</th><th>Score</th></tr></thead><tbody></tbody>`;
    const tbody = table.querySelector('tbody');

    topScores.forEach((e, i) => {
        const tr = document.createElement('tr');
        if (i < 3) tr.className = `top-${i + 1}`;
        tr.innerHTML = `
            <td><span class="table-rank">${i < 3 ? `<span class="table-medal">${medals[i]}</span>` : ''}<span class="table-num">#${i + 1}</span></span></td>
            <td><span class="table-name">${e.name}</span></td>
            <td><span class="table-score">${e.score} pts</span></td>
        `;
        tbody.appendChild(tr);
    });

    content.appendChild(table);
}

// Events
playerNameInput.addEventListener('input', e => { playerName = e.target.value.trim(); openBtn.disabled = !playerName; });
openBtn.addEventListener('click', () => playerName && showPage(questionPage));
yesBtn.addEventListener('click', handleYesClick);
['mouseenter', 'mouseover', 'focus', 'touchstart', 'click'].forEach(ev => noBtn.addEventListener(ev, escapeNoButton));
navLinks.forEach(link => link.addEventListener('click', e => { e.preventDefault(); navigateToSection(link.dataset.page); }));
document.getElementById('goToQuizBtn').addEventListener('click', startQuiz);
document.getElementById('retakeQuizBtn').addEventListener('click', startQuiz);
document.getElementById('viewLeaderboardBtn').addEventListener('click', () => { showPage(leaderboardPage); loadLeaderboard(); });
document.getElementById('takeQuizFromLeaderboard').addEventListener('click', () => playerName ? startQuiz() : (showPage(landingPage), alert('Enter name first! 💕')));

// Init
createFloatingHearts();
