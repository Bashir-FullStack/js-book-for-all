// Get elements
const passwordInput = document.getElementById('passwordInput');
const unlockBtn = document.getElementById('unlockBtn');
const timerDisplay = document.getElementById('timerDisplay');
const timerBar = document.getElementById('timerBar');

// Correct password
const CORRECT_PASSWORD = 'BAhsir';

// Timer settings - 5 days in seconds
let totalSeconds = 5 * 24 * 60 * 60; // 432,000 seconds
let remainingSeconds = totalSeconds;

// Start countdown timer
function startCountdown() {
    setInterval(() => {
        remainingSeconds--;
        updateTimerDisplay();
        updateProgressBar();

        if (remainingSeconds <= 0) {
            remainingSeconds = 0;
            timerDisplay.textContent = '0d 00h 00m 00s';
            showAlert('TIME\'S UP', 'System files have been permanently deleted.', 'error');
        }
    }, 1000); // Update every second
}

// Format and display timer
function updateTimerDisplay() {
    const days = Math.floor(remainingSeconds / (24 * 60 * 60));
    const hours = Math.floor((remainingSeconds % (24 * 60 * 60)) / (60 * 60));
    const minutes = Math.floor((remainingSeconds % (60 * 60)) / 60);
    const seconds = remainingSeconds % 60;

    timerDisplay.textContent = `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
}

// Update progress bar width
function updateProgressBar() {
    const percentageRemaining = (remainingSeconds / totalSeconds) * 100;
    timerBar.style.width = percentageRemaining + '%';
}

// Unlock button functionality
unlockBtn.addEventListener('click', function() {
    const enteredPassword = passwordInput.value;
    
    if (enteredPassword === CORRECT_PASSWORD) {
        showAlert('SUCCESS', '✓ Password correct! System unlocked (Educational demo)', 'success');
        timerDisplay.style.color = '#00aa00';
        unlockBtn.disabled = true;
        passwordInput.disabled = true;
        unlockBtn.style.opacity = '0.5';
        setTimeout(() => {
            passwordInput.value = '';
            passwordInput.placeholder = 'Access granted!';
        }, 12000);
    } else if (enteredPassword === '') {
        showAlert('ERROR', '⚠️ Password field is empty!', 'error');
        shakeElement(passwordInput);
    } else {
        showAlert('ERROR', '✗ Invalid password! Try again.', 'error');
        passwordInput.value = '';
        shakeElement(passwordInput);
    }
});

// Allow Enter key to trigger unlock
passwordInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        unlockBtn.click();
    }
});

// Shake animation for error
function shakeElement(element) {
    element.style.animation = 'shake 0.5s';
    setTimeout(() => {
        element.style.animation = '';
    }, 500);
}

// Alert function
function showAlert(title, message, type) {
    const alertDiv = document.createElement('div');
    const bgColor = type === 'success' ? '#00aa00' : '#ff0000';
    alertDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: ${bgColor};
        color: white;
        padding: 2rem;
        border-radius: 10px;
        font-weight: bold;
        z-index: 10000;
        text-align: center;
        box-shadow: 0 0 30px rgba(${type === 'success' ? '0, 170, 0' : '255, 0, 0'}, 0.5);
        animation: slideIn 0.3s ease-out;
    `;
    alertDiv.innerHTML = `<div style="font-size: 1.2rem; margin-bottom: 0.5rem;">${title}</div><div>${message}</div>`;
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 3000);
}

// Add shake animation to stylesheet
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
        20%, 40%, 60%, 80% { transform: translateX(5px); }
    }
`;
document.head.appendChild(style);

// Start the countdown when page loads
window.addEventListener('load', () => {
    updateTimerDisplay();
    updateProgressBar();
    startCountdown();
});
