// Game State
let gameState = {
    players: [],
    scores: {},
    currentPlayerIndex: -1,
    lastPlayerIndex: -1,
    difficulty: 'mix',
    usedQuestions: {
        truth: [],
        dare: []
    }
};

// DOM Elements
const els = {
    appContainer: document.getElementById('app-container'),
    startScreen: document.getElementById('start-screen'),
    gameScreen: document.getElementById('game-screen'),
    playerInput: document.getElementById('player-input'),
    addPlayerBtn: document.getElementById('add-player-btn'),
    playerList: document.getElementById('player-list'),
    difficultySelect: document.getElementById('difficulty-select'),
    startGameBtn: document.getElementById('start-game-btn'),
    homeBtn: document.getElementById('home-btn'),
    leaderboardBtn: document.getElementById('leaderboard-btn'),
    currentDifficulty: document.getElementById('current-difficulty'),
    currentPlayerName: document.getElementById('current-player-name'),
    playersCircle: document.getElementById('players-circle'),
    spinBottle: document.getElementById('spin-bottle'),
    spinBtn: document.getElementById('spin-btn'),
    choiceContainer: document.getElementById('choice-container'),
    btnTruth: document.getElementById('btn-truth'),
    btnDare: document.getElementById('btn-dare'),
    skipTurnBtn: document.getElementById('skip-turn-btn'),
    leaderboardModal: document.getElementById('leaderboard-modal'),
    closeLeaderboard: document.getElementById('close-leaderboard'),
    scoreList: document.getElementById('score-list'),
    questionModal: document.getElementById('question-modal'),
    questionTypeTitle: document.getElementById('question-type-title'),
    questionText: document.getElementById('question-text'),
    timerContainer: document.getElementById('timer-container'),
    timerValue: document.getElementById('timer-value'),
    btnCompleted: document.getElementById('btn-completed'),
    btnFailed: document.getElementById('btn-failed'),
    themeToggle: document.getElementById('theme-toggle'),
    confettiCanvas: document.getElementById('confetti-canvas')
};

// Audio Context (Optional simple beeps)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playTone(frequency, type, duration) {
    if(audioCtx.state === 'suspended') audioCtx.resume();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start();
    gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);
    oscillator.stop(audioCtx.currentTime + duration);
}

// Sound effects
const playSpinSound = () => playTone(300, 'sine', 0.1);
const playDingSound = () => playTone(600, 'triangle', 0.3);
const playSuccessSound = () => { playTone(400, 'sine', 0.1); setTimeout(() => playTone(600, 'sine', 0.2), 100); };
const playFailSound = () => playTone(200, 'sawtooth', 0.5);

// Load from LocalStorage
function loadProgress() {
    const savedState = localStorage.getItem('truthOrDareState');
    if (savedState) {
        try {
            const parsed = JSON.parse(savedState);
            gameState = { ...gameState, ...parsed };
            // Ensure lastPlayerIndex exists for compatibility
            if (gameState.lastPlayerIndex === undefined) gameState.lastPlayerIndex = -1;
            updatePlayerList();
            checkStartButton();
            if (gameState.currentPlayerIndex !== -1 && gameState.players.length > 0) {
                // Return to start screen layout but retain data
                gameState.currentPlayerIndex = -1;
            }
            if (gameState.difficulty) {
                els.difficultySelect.value = gameState.difficulty;
            }
        } catch(e) { console.error("Error parsing saved state"); }
    }
}

// Save to LocalStorage
function saveProgress() {
    localStorage.setItem('truthOrDareState', JSON.stringify(gameState));
}

// Initializers
function init() {
    loadProgress();
    setupEventListeners();
    initTheme();
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
}

// Event Listeners
function setupEventListeners() {
    els.addPlayerBtn.addEventListener('click', addPlayer);
    els.playerInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') addPlayer(); });
    els.difficultySelect.addEventListener('change', (e) => { gameState.difficulty = e.target.value; saveProgress(); });
    els.startGameBtn.addEventListener('click', startGame);
    els.homeBtn.addEventListener('click', goHome);
    els.spinBtn.addEventListener('click', spinForPlayer);
    els.btnTruth.addEventListener('click', () => showQuestion('truth'));
    els.btnDare.addEventListener('click', () => showQuestion('dare'));
    els.skipTurnBtn.addEventListener('click', skipTurn);
    els.leaderboardBtn.addEventListener('click', showLeaderboard);
    els.closeLeaderboard.addEventListener('click', () => els.leaderboardModal.classList.remove('active'));
    els.btnCompleted.addEventListener('click', completeQuestion);
    els.btnFailed.addEventListener('click', failQuestion);
    els.themeToggle.addEventListener('click', toggleTheme);
}

// Player Management
function addPlayer() {
    const name = els.playerInput.value.trim();
    if (name && !gameState.players.includes(name)) {
        gameState.players.push(name);
        if (gameState.scores[name] === undefined) gameState.scores[name] = 0;
        els.playerInput.value = '';
        updatePlayerList();
        checkStartButton();
        saveProgress();
    }
}

// Accessible globally from HTML onclick
window.removePlayer = function(name) {
    gameState.players = gameState.players.filter(p => p !== name);
    updatePlayerList();
    checkStartButton();
    saveProgress();
};

function updatePlayerList() {
    els.playerList.innerHTML = '';
    gameState.players.forEach(name => {
        const li = document.createElement('li');
        li.className = 'player-item';
        li.innerHTML = `
            <span>${name} <small>(${gameState.scores[name] || 0} pts)</small></span>
            <button class="remove-player" onclick="removePlayer('${name}')"><i class="fas fa-trash-alt"></i></button>
        `;
        els.playerList.appendChild(li);
    });
}

function checkStartButton() {
    els.startGameBtn.disabled = gameState.players.length < 2;
}

// Game Flow functions
function drawPlayersCircle() {
    if (!els.playersCircle) return;
    els.playersCircle.innerHTML = '';
    const totalPlayers = gameState.players.length;
    const radius = 110; // Radius for player names
    
    gameState.players.forEach((player, index) => {
        // Start from top (-90 degrees)
        const angle = (index / totalPlayers) * 2 * Math.PI - (Math.PI / 2);
        const x = radius * Math.cos(angle);
        const y = radius * Math.sin(angle);
        
        const el = document.createElement('div');
        el.className = 'circle-player';
        el.id = `circle-player-${index}`;
        el.textContent = player;
        el.style.left = `calc(50% + ${x}px)`;
        el.style.top = `calc(50% + ${y}px)`;
        els.playersCircle.appendChild(el);
    });
}

function startGame() {
    if (gameState.players.length < 2) return;
    els.startScreen.classList.remove('active');
    els.gameScreen.classList.add('active');
    const diffMap = { mix: 'Mixed', easy: 'Easy', medium: 'Medium', hard: 'Hard' };
    els.currentDifficulty.textContent = diffMap[gameState.difficulty];
    drawPlayersCircle();
    resetTurnUI();
}

function goHome() {
    els.gameScreen.classList.remove('active');
    els.startScreen.classList.add('active');
    updatePlayerList();
}

function resetTurnUI() {
    els.currentPlayerName.textContent = "Spin to select!";
    document.querySelectorAll('.circle-player').forEach(el => el.classList.remove('selected'));
    els.spinBtn.classList.remove('hidden');
    els.spinBtn.disabled = false;
    els.choiceContainer.classList.add('hidden');
    els.skipTurnBtn.classList.add('hidden');
}

let currentRotation = 0;
let spinningAnimationInterval;

function spinForPlayer() {
    els.spinBtn.disabled = true;
    els.choiceContainer.classList.add('hidden');
    els.skipTurnBtn.classList.add('hidden');
    playSpinSound();
    
    document.querySelectorAll('.circle-player').forEach(el => el.classList.remove('selected'));
    
    // Fun visually rapid name flipping during spin
    els.currentPlayerName.classList.add('spinning-name');
    spinningAnimationInterval = setInterval(() => {
        const randomName = gameState.players[Math.floor(Math.random() * gameState.players.length)];
        els.currentPlayerName.textContent = randomName;
    }, 100);
    
    // Select target player (ensure it's not the same as last time if players > 1)
    let newIndex = Math.floor(Math.random() * gameState.players.length);
    if (gameState.players.length > 1) {
        while (newIndex === gameState.lastPlayerIndex) {
            newIndex = Math.floor(Math.random() * gameState.players.length);
        }
    }
    
    gameState.currentPlayerIndex = newIndex;
    gameState.lastPlayerIndex = newIndex;
    saveProgress();
    
    const targetIndex = gameState.currentPlayerIndex;
    const totalPlayers = gameState.players.length;
    
    // Calculate target angle. Bottle points UP (0deg) by default.
    // Index 0 is at -90deg in circle math, but CSS rotate(0deg) points UP, so index 0 = 0deg.
    const sliceAngle = 360 / totalPlayers;
    const targetAngle = targetIndex * sliceAngle;
    
    // Add extra full spins (e.g. 5 spins)
    const spins = 5;
    const extraDegrees = spins * 360;
    
    // Calculate total rotation
    let remainder = currentRotation % 360;
    if (remainder < 0) remainder += 360; // Just in case
    
    // Nearest angle that lands on targetAngle
    const rotationDiff = targetAngle - remainder;
    let finalRotation = currentRotation + extraDegrees + rotationDiff;
    
    // Ensure we always rotate forward
    if (rotationDiff < 0) {
        finalRotation += 360;
    }
    
    currentRotation = finalRotation;
    if(els.spinBottle) els.spinBottle.style.transform = `rotate(${currentRotation}deg)`;
    
    // Play a spinning sound approximation
    let spinSoundInterval = setInterval(() => playSpinSound(), 300);
    
    setTimeout(() => {
        clearInterval(spinSoundInterval);
        clearInterval(spinningAnimationInterval);
        els.currentPlayerName.classList.remove('spinning-name');
        finishSpin(targetIndex);
    }, 3000); // Wait 3 seconds for CSS transition
}

function finishSpin(targetIndex) {
    const selectedPlayer = gameState.players[targetIndex];
    els.currentPlayerName.textContent = selectedPlayer;
    
    const highlightedNode = document.getElementById(`circle-player-${targetIndex}`);
    if(highlightedNode) highlightedNode.classList.add('selected');
    
    playDingSound();
    
    // Delay before showing truth/dare choices
    setTimeout(() => {
        els.spinBtn.classList.add('hidden');
        els.spinBtn.disabled = false;
        els.choiceContainer.classList.remove('hidden');
        els.skipTurnBtn.classList.remove('hidden');
    }, 800);
}

// Questions Logic
function getRandomQuestion(type) {
    const diff = gameState.difficulty;
    const allQuestions = questionsDB[type][diff];
    let available = allQuestions.filter(q => !gameState.usedQuestions[type].includes(q));
    if (available.length === 0) {
        gameState.usedQuestions[type] = [];
        available = allQuestions;
    }
    const randomIdx = Math.floor(Math.random() * available.length);
    const question = available[randomIdx];
    gameState.usedQuestions[type].push(question);
    saveProgress();
    return question;
}

let currentTimer = null;
let currentTimerValue = 0;

function showQuestion(type) {
    const question = getRandomQuestion(type);
    els.questionTypeTitle.textContent = type.toUpperCase();
    els.questionTypeTitle.style.color = type === 'truth' ? 'var(--truth-color)' : 'var(--dare-color)';
    els.questionText.textContent = question;
    els.questionModal.classList.add('active');
    
    if (type === 'dare') {
        els.timerContainer.classList.remove('hidden');
        currentTimerValue = 30;
        els.timerValue.textContent = currentTimerValue;
        currentTimer = setInterval(() => {
            currentTimerValue--;
            els.timerValue.textContent = currentTimerValue;
            if (currentTimerValue <= 5) els.timerValue.classList.add('timer-warning');
            if (currentTimerValue <= 0) {
                clearInterval(currentTimer);
                els.timerValue.classList.remove('timer-warning');
                playFailSound();
            }
        }, 1000);
    } else {
        els.timerContainer.classList.add('hidden');
    }
}

function closeQuestionModal() {
    els.questionModal.classList.remove('active');
    if (currentTimer) {
        clearInterval(currentTimer);
        currentTimer = null;
    }
    els.timerValue.classList.remove('timer-warning');
    resetTurnUI();
}

function completeQuestion() {
    const activePlayer = gameState.players[gameState.currentPlayerIndex];
    if(activePlayer) {
        gameState.scores[activePlayer] += 1;
        saveProgress();
    }
    playSuccessSound();
    fireConfetti();
    closeQuestionModal();
}

function failQuestion() {
    playFailSound();
    closeQuestionModal();
}

function skipTurn() {
    const activePlayer = gameState.players[gameState.currentPlayerIndex];
    if(activePlayer) {
        gameState.scores[activePlayer] -= 1;
        saveProgress();
    }
    playFailSound();
    resetTurnUI();
}

// Leaderboard
function showLeaderboard() {
    els.scoreList.innerHTML = '';
    const sorted = Object.entries(gameState.scores)
        .filter(([name]) => gameState.players.includes(name) || gameState.scores[name] !== 0)
        .sort((a, b) => b[1] - a[1]);
        
    sorted.forEach(([name, score], index) => {
        const li = document.createElement('li');
        li.className = 'score-item';
        let rankIcon = `#${index + 1}`;
        if(index === 0) rankIcon = '<i class="fas fa-crown" style="color: gold;"></i>';
        if(index === 1) rankIcon = '<i class="fas fa-medal" style="color: silver;"></i>';
        if(index === 2) rankIcon = '<i class="fas fa-medal" style="color: #cd7f32;"></i>'; 
        
        li.innerHTML = `
            <span class="rank">${rankIcon}</span>
            <span class="name">${name}</span>
            <span class="points">${score} pts</span>
        `;
        els.scoreList.appendChild(li);
    });
    els.leaderboardModal.classList.add('active');
}

// Theme Handling
function initTheme() {
    const saved = localStorage.getItem('truthOrDareTheme');
    if (saved === 'light') {
        document.body.classList.remove('dark-mode');
        els.themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    } else {
        document.body.classList.add('dark-mode');
        els.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('truthOrDareTheme', isDark ? 'dark' : 'light');
    els.themeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

// Confetti Effect (Simple Canvas Implementation)
let confettiParticles = [];
const can = els.confettiCanvas;
const ctx = can.getContext('2d');

function resizeCanvas() {
    can.width = window.innerWidth;
    can.height = window.innerHeight;
}

function fireConfetti() {
    confettiParticles = [];
    const colors = ['#f72585', '#7209b7', '#3a0ca3', '#4361ee', '#4cc9f0', '#00ff00', '#ffff00'];
    
    for (let i = 0; i < 150; i++) {
        confettiParticles.push({
            x: can.width / 2,
            y: can.height / 2,
            r: Math.random() * 6 + 2,
            dx: Math.random() * 20 - 10,
            dy: Math.random() * -20 - 5,
            color: colors[Math.floor(Math.random() * colors.length)],
            tilt: Math.floor(Math.random() * 10) - 10,
            tiltAngleInc: (Math.random() * 0.07) + 0.05,
            tiltAngle: 0
        });
    }
    
    requestAnimationFrame(renderConfetti);
}

function renderConfetti() {
    if(confettiParticles.length === 0) return;
    
    ctx.clearRect(0, 0, can.width, can.height);
    let active = false;
    
    for (let i = 0; i < confettiParticles.length; i++) {
        let p = confettiParticles[i];
        p.tiltAngle += p.tiltAngleInc;
        p.y += (Math.cos(p.tiltAngle) + 1 + p.r / 2) / 2;
        p.x += Math.sin(p.tiltAngle) * 2;
        p.dy += 0.5; // gravity
        p.x += p.dx;
        p.y += p.dy;
        
        if (p.y <= can.height) {
            active = true;
            ctx.beginPath();
            ctx.lineWidth = p.r;
            ctx.strokeStyle = p.color;
            ctx.moveTo(p.x + p.tilt + p.r, p.y);
            ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r);
            ctx.stroke();
        }
    }
    
    if (active) {
        requestAnimationFrame(renderConfetti);
    } else {
        ctx.clearRect(0, 0, can.width, can.height);
        confettiParticles = [];
    }
}

// Start app
init();
