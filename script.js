let targetNumber = "";
let startTime;
let bestScore = localStorage.getItem('bestScore') || Infinity;
let bestMarathon = localStorage.getItem('bestMarathon') || 0;
let gameStarted = false;
let isZeroMode = false;
let currentMode = "classic"; 

let timeLeft = 30.0;
let score = 0;
let marathonInterval;
let totalErrors = 0;
let totalSolved = 0;
let statsTimeout; 

const display = document.getElementById('captcha-display');
const input = document.getElementById('user-input');
const timerDisplay = document.getElementById('timer');
const bestDisplay = document.getElementById('best-score');
const historyContainer = document.getElementById('last-attempt');
const zeroToggle = document.getElementById('zero-toggle');

const classicStats = document.getElementById('classic-stats');
const marathonStats = document.getElementById('marathon-stats');
const timeLeftDisplay = document.getElementById('time-left');
const scoreDisplay = document.getElementById('score');
const bestMarathonDisplay = document.getElementById('best-marathon');

if (bestScore !== Infinity) bestDisplay.innerText = bestScore;
bestMarathonDisplay.innerText = bestMarathon;

document.getElementById('mode-classic').addEventListener('click', () => switchMode('classic'));
document.getElementById('mode-marathon').addEventListener('click', () => switchMode('marathon'));

function switchMode(mode) {
    resetFull();
    currentMode = mode;
    document.getElementById('mode-classic').classList.toggle('active', mode === 'classic');
    document.getElementById('mode-marathon').classList.toggle('active', mode === 'marathon');
    classicStats.style.display = mode === 'classic' ? 'block' : 'none';
    marathonStats.style.display = mode === 'marathon' ? 'block' : 'none';
    prepareGame();
}

zeroToggle.addEventListener('change', () => {
    isZeroMode = zeroToggle.checked;
    resetFull();
    zeroToggle.blur();
});

function prepareGame() {
    gameStarted = false;
    clearInterval(marathonInterval);
    marathonInterval = null;
    display.innerText = "Нажми 'N'";
    display.classList.add('waiting');
    display.style.color = "#57606f";
    input.value = "";
    input.disabled = true;
    
    if (currentMode === "marathon") {
        timeLeft = 30.0;
        score = 0;
        totalErrors = 0;
        totalSolved = 0;
        timeLeftDisplay.innerText = "30.0";
        scoreDisplay.innerText = "0";
    }
}

function generateCaptcha() {
    if (statsTimeout) {
        clearTimeout(statsTimeout);
        statsTimeout = null;
    }
    
    if (currentMode === "marathon" && score === 0) {
        historyContainer.innerHTML = "";
    }

    gameStarted = true;
    display.classList.remove('waiting');
    display.style.color = "#eccc68";
    
    let digits = "";
    for (let i = 0; i < 4; i++) {
        digits += Math.floor(Math.random() * 10).toString();
    }
    targetNumber = isZeroMode ? digits + "0" : digits + Math.floor(Math.random() * 10).toString();
    
    display.innerText = targetNumber;
    input.disabled = false;
    input.value = "";
    input.maxLength = 10; // ОГРАНИЧЕНИЕ В 10 СИМВОЛОВ
    input.focus();
    startTime = Date.now();

    if (currentMode === "marathon" && !marathonInterval) {
        historyContainer.innerHTML = "";
        startMarathonTimer();
    }
}

function startMarathonTimer() {
    marathonInterval = setInterval(() => {
        timeLeft -= 0.1;
        if (timeLeft <= 0) {
            timeLeft = 0;
            endMarathon();
        }
        timeLeftDisplay.innerText = timeLeft.toFixed(1);
    }, 100);
}

function endMarathon() {
    clearInterval(marathonInterval);
    marathonInterval = null;
    gameStarted = false;
    input.disabled = true;
    display.innerText = "КОНЕЦ!";
    display.style.color = "#ff4757";
    
    let avgTime = totalSolved > 0 ? (30 / totalSolved).toFixed(2) : "0.00";

    if (score > bestMarathon) {
        bestMarathon = score;
        localStorage.setItem('bestMarathon', bestMarathon);
        bestMarathonDisplay.innerText = bestMarathon;
    }
    
    historyContainer.innerHTML = `
        <div style="text-align: left; font-size: 12px; line-height: 1.4;">
            <p style="color: #eccc68; font-weight: bold; margin: 0 0 5px 0;">ИТОГИ МАРАФОНА:</p>
            <p style="margin: 2px 0;">✅ Верно: <b>${totalSolved}</b></p>
            <p style="margin: 2px 0;">❌ Ошибок: <b style="color: #ff4757;">${totalErrors}</b></p>
            <p style="margin: 2px 0;">⏱ Среднее время: <b>${avgTime} сек.</b></p>
        </div>
    `;
    
    statsTimeout = setTimeout(prepareGame, 5000);
}

window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if ((key === 'n' || key === 'т') && !gameStarted) {
        e.preventDefault();
        generateCaptcha();
    }
});

input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && gameStarted) {
        const userValue = input.value;
        const timeTaken = ((Date.now() - startTime) / 1000).toFixed(2);

        if (userValue === targetNumber) {
            if (currentMode === "classic") {
                timerDisplay.innerText = timeTaken;
                if (parseFloat(timeTaken) < parseFloat(bestScore)) {
                    bestScore = timeTaken;
                    bestDisplay.innerText = bestScore;
                    localStorage.setItem('bestScore', bestScore);
                }
                historyContainer.innerHTML = `
                    <p style="color: #2ed573; font-weight: bold; margin: 0;">ВЕРНО!</p>
                    <p style="margin: 5px 0;">Было: ${targetNumber} | Ввод: ${userValue}</p>
                `;
                prepareGame();
            } else {
                score++;
                totalSolved++;
                scoreDisplay.innerText = score;
                generateCaptcha();
            }
        } else {
            if (currentMode === "classic") {
                timerDisplay.innerText = timeTaken;
                historyContainer.innerHTML = `
                    <p style="color: #ff4757; font-weight: bold; margin: 0;">ОШИБКА!</p>
                    <p style="margin: 5px 0;">Было: <b>${targetNumber}</b> | Ввод: <b style="color:#ff4757">${userValue || "пусто"}</b></p>
                `;
                prepareGame();
            } else {
                totalErrors++;
                input.style.outline = "2px solid red";
                setTimeout(() => input.style.outline = "none", 200);
                generateCaptcha();
            }
        }
    }
});

function resetFull() {
    clearInterval(marathonInterval);
    marathonInterval = null;
    if (statsTimeout) clearTimeout(statsTimeout);
    statsTimeout = null;
    historyContainer.innerHTML = "";
    prepareGame();
}

input.addEventListener('input', () => { input.value = input.value.replace(/\D/g, ''); });

document.getElementById('start-btn').addEventListener('click', () => {
    localStorage.clear();
    location.reload();
});

prepareGame();