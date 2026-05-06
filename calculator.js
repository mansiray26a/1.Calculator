// ===== Scientific Calculator – Logic =====

// --- State ---
let currentDisplay = '0';
let expression = '';
let history = [];
let isNewResult = false;

// --- DOM References ---
const displayEl = document.getElementById('display');
const expressionEl = document.getElementById('expression');
const historyPanel = document.getElementById('history-panel');
const historyList = document.getElementById('history-list');
const scientificGrid = document.getElementById('scientific-buttons');

// --- Display Helpers ---
function updateDisplay(value) {
    displayEl.value = value;
    displayEl.classList.remove('error');
    // Auto-shrink font if content is long
    if (value.length > 14) {
        displayEl.style.fontSize = '1.6rem';
    } else if (value.length > 10) {
        displayEl.style.fontSize = '2rem';
    } else {
        displayEl.style.fontSize = '';
    }
}

function updateExpression(text) {
    expressionEl.textContent = text;
}

function showError(msg) {
    displayEl.value = msg || 'Error';
    displayEl.classList.add('error');
    currentDisplay = '0';
}

// --- Core Input ---
function appendToDisplay(char) {
    if (isNewResult) {
        // If user types a digit after getting a result, start fresh
        if (!isOperator(char) && char !== '(' && char !== ')') {
            currentDisplay = '';
            updateExpression('');
        }
        isNewResult = false;
    }

    if (currentDisplay === '0' && !isOperator(char) && char !== '.' && char !== '(' && char !== ')') {
        currentDisplay = char;
    } else {
        currentDisplay += char;
    }
    updateDisplay(currentDisplay);
}

function isOperator(ch) {
    return ['+', '-', '×', '÷', '^', '%', '×10^'].includes(ch);
}

function clearDisplay() {
    currentDisplay = '0';
    expression = '';
    isNewResult = false;
    updateDisplay('0');
    updateExpression('');
}

function backspace() {
    if (isNewResult) {
        clearDisplay();
        return;
    }
    if (currentDisplay.length > 1) {
        currentDisplay = currentDisplay.slice(0, -1);
    } else {
        currentDisplay = '0';
    }
    updateDisplay(currentDisplay);
}

// --- Evaluate ---
function calculate() {
    if (!currentDisplay || currentDisplay === '0') return;

    try {
        const expr = currentDisplay;
        const evalExpr = prepareForEval(expr);
        let result = Function('"use strict"; return (' + evalExpr + ')')();

        if (result === Infinity || result === -Infinity) {
            showError('Infinity');
            return;
        }
        if (isNaN(result)) {
            showError('Undefined');
            return;
        }

        // Round to avoid floating point mess
        result = parseFloat(result.toPrecision(12));

        // Save to history
        addToHistory(expr, result);

        updateExpression(formatExpression(expr) + ' =');
        currentDisplay = String(result);
        updateDisplay(currentDisplay);
        isNewResult = true;
    } catch (e) {
        showError('Syntax Error');
    }
}

function prepareForEval(expr) {
    let e = expr;
    e = e.replace(/×/g, '*');
    e = e.replace(/÷/g, '/');
    e = e.replace(/−/g, '-');
    e = e.replace(/π/g, '(' + Math.PI + ')');
    e = e.replace(/(?<![a-zA-Z])e(?![a-zA-Z\d])/g, '(' + Math.E + ')');
    e = e.replace(/×10\^/g, '*Math.pow(10,');
    // Handle power operator
    e = e.replace(/\^/g, '**');
    e = e.replace(/%/g, '%');
    return e;
}

function formatExpression(expr) {
    return expr;
}

// --- Scientific Functions ---
function sciFunc(func) {
    try {
        let val = parseFloat(currentDisplay);
        if (isNaN(val)) {
            showError('Invalid Input');
            return;
        }

        let result;
        let label;

        switch (func) {
            case 'sin':
                result = Math.sin(toRadians(val));
                label = `sin(${val}°)`;
                break;
            case 'cos':
                result = Math.cos(toRadians(val));
                label = `cos(${val}°)`;
                break;
            case 'tan':
                result = Math.tan(toRadians(val));
                label = `tan(${val}°)`;
                break;
            case 'asin':
                if (val < -1 || val > 1) { showError('Domain Error'); return; }
                result = toDegrees(Math.asin(val));
                label = `sin⁻¹(${val})`;
                break;
            case 'acos':
                if (val < -1 || val > 1) { showError('Domain Error'); return; }
                result = toDegrees(Math.acos(val));
                label = `cos⁻¹(${val})`;
                break;
            case 'atan':
                result = toDegrees(Math.atan(val));
                label = `tan⁻¹(${val})`;
                break;
            case 'log':
                if (val <= 0) { showError('Domain Error'); return; }
                result = Math.log10(val);
                label = `log(${val})`;
                break;
            case 'ln':
                if (val <= 0) { showError('Domain Error'); return; }
                result = Math.log(val);
                label = `ln(${val})`;
                break;
            case 'sqrt':
                if (val < 0) { showError('Domain Error'); return; }
                result = Math.sqrt(val);
                label = `√(${val})`;
                break;
            case 'cbrt':
                result = Math.cbrt(val);
                label = `∛(${val})`;
                break;
            case 'pow2':
                result = Math.pow(val, 2);
                label = `(${val})²`;
                break;
            case 'pow3':
                result = Math.pow(val, 3);
                label = `(${val})³`;
                break;
            case 'fact':
                if (val < 0 || !Number.isInteger(val)) { showError('Domain Error'); return; }
                if (val > 170) { showError('Overflow'); return; }
                result = factorial(val);
                label = `${val}!`;
                break;
            case 'inv':
                if (val === 0) { showError('Divide by 0'); return; }
                result = 1 / val;
                label = `1/(${val})`;
                break;
            case 'abs':
                result = Math.abs(val);
                label = `|${val}|`;
                break;
            default:
                return;
        }

        result = parseFloat(result.toPrecision(12));
        addToHistory(label, result);
        updateExpression(label + ' =');
        currentDisplay = String(result);
        updateDisplay(currentDisplay);
        isNewResult = true;
    } catch (e) {
        showError('Error');
    }
}

function toRadians(deg) { return deg * (Math.PI / 180); }
function toDegrees(rad) { return rad * (180 / Math.PI); }

function factorial(n) {
    if (n === 0 || n === 1) return 1;
    let result = 1;
    for (let i = 2; i <= n; i++) result *= i;
    return result;
}

// --- Mode Toggle ---
function switchMode(mode) {
    const stdBtn = document.getElementById('btn-standard');
    const sciBtn = document.getElementById('btn-scientific');
    const calcEl = document.getElementById('calculator');

    if (mode === 'scientific') {
        scientificGrid.classList.remove('hidden');
        sciBtn.classList.add('active');
        stdBtn.classList.remove('active');
        calcEl.classList.add('scientific-mode');
    } else {
        scientificGrid.classList.add('hidden');
        stdBtn.classList.add('active');
        sciBtn.classList.remove('active');
        calcEl.classList.remove('scientific-mode');
    }
}

// --- History ---
function addToHistory(expr, result) {
    history.unshift({ expression: expr, result: result });
    if (history.length > 20) history.pop();
    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = '';
    history.forEach((item, idx) => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `
            <span class="hist-expression">${item.expression}</span>
            <span class="hist-result">${item.result}</span>
        `;
        div.onclick = () => {
            currentDisplay = String(item.result);
            updateDisplay(currentDisplay);
            isNewResult = true;
        };
        historyList.appendChild(div);
    });
}

function toggleHistory() {
    historyPanel.classList.toggle('hidden');
}

function clearHistory() {
    history = [];
    renderHistory();
}

// --- Keyboard Support ---
document.addEventListener('keydown', (e) => {
    e.preventDefault();
    const key = e.key;
    let targetBtn = null;

    if (key >= '0' && key <= '9') {
        appendToDisplay(key);
        targetBtn = document.getElementById('btn-' + key);
    } else if (key === '.') {
        appendToDisplay('.');
        targetBtn = document.getElementById('btn-dot');
    } else if (key === '+') {
        appendToDisplay('+');
        targetBtn = document.getElementById('btn-plus');
    } else if (key === '-') {
        appendToDisplay('-');
        targetBtn = document.getElementById('btn-minus');
    } else if (key === '*') {
        appendToDisplay('×');
        targetBtn = document.getElementById('btn-multiply');
    } else if (key === '/') {
        appendToDisplay('÷');
        targetBtn = document.getElementById('btn-divide');
    } else if (key === 'Enter' || key === '=') {
        calculate();
        targetBtn = document.getElementById('btn-equals');
    } else if (key === 'Backspace') {
        backspace();
        targetBtn = document.getElementById('btn-backspace');
    } else if (key === 'Escape' || key === 'Delete') {
        clearDisplay();
        targetBtn = document.getElementById('btn-ac');
    } else if (key === '(') {
        appendToDisplay('(');
        targetBtn = document.getElementById('btn-paren-open');
    } else if (key === ')') {
        appendToDisplay(')');
        targetBtn = document.getElementById('btn-paren-close');
    } else if (key === '^') {
        appendToDisplay('^');
    }

    // Visual feedback
    if (targetBtn) {
        targetBtn.classList.add('key-active');
        setTimeout(() => targetBtn.classList.remove('key-active'), 150);
    }
});

// --- Ripple Effect on Click ---
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        const ripple = document.createElement('span');
        ripple.className = 'ripple-effect';
        const rect = this.getBoundingClientRect();
        ripple.style.left = (e.clientX - rect.left - 10) + 'px';
        ripple.style.top = (e.clientY - rect.top - 10) + 'px';
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 500);
    });
});

// --- Init ---
updateDisplay('0');
