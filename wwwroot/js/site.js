// Calculator State
let currentInput = "0";
let previousInput = null;
let currentOperator = null;
let waitingForOperand = false;

const displayElement = document.getElementById("display");

function updateDisplay() {
    let displayValue = currentInput;
    if (displayValue.length > 16) {
        const num = parseFloat(displayValue);
        if (!isNaN(num)) {
            displayValue = num.toExponential(8);
        }
    }
    displayElement.textContent = displayValue;
}

function inputDigit(digit) {
    if (waitingForOperand) {
        currentInput = digit;
        waitingForOperand = false;
    } else {
        currentInput = currentInput === "0" ? digit : currentInput + digit;
    }
    updateDisplay();
}

function inputDecimal() {
    if (waitingForOperand) {
        currentInput = "0.";
        waitingForOperand = false;
        updateDisplay();
        return;
    }
    if (!currentInput.includes(".")) {
        currentInput += ".";
        updateDisplay();
    }
}

function clearAll() {
    currentInput = "0";
    previousInput = null;
    currentOperator = null;
    waitingForOperand = false;
    updateDisplay();
}

function deleteLast() {
    if (waitingForOperand) return;
    if (currentInput.length === 1 || (currentInput.length === 2 && currentInput.startsWith("-"))) {
        currentInput = "0";
    } else {
        currentInput = currentInput.slice(0, -1);
    }
    updateDisplay();
}

function negate() {
    const value = parseFloat(currentInput);
    if (isNaN(value)) return;
    currentInput = (value * -1).toString();
    updateDisplay();
}

function percent() {
    const value = parseFloat(currentInput);
    if (isNaN(value)) return;
    currentInput = (value / 100).toString();
    waitingForOperand = false;
    updateDisplay();
}

function performOperation(operator) {
    if (currentOperator && !waitingForOperand) {
        calculate();
    }
    previousInput = currentInput;
    currentOperator = operator;
    waitingForOperand = true;
}

function calculate() {
    if (currentOperator === null || waitingForOperand) return;
    const prev = parseFloat(previousInput);
    const current = parseFloat(currentInput);
    if (isNaN(prev) || isNaN(current)) return;
    
    let result = 0;
    switch (currentOperator) {
        case "add": result = prev + current; break;
        case "subtract": result = prev - current; break;
        case "multiply": result = prev * current; break;
        case "divide":
            if (current === 0) {
                clearAll();
                displayElement.textContent = "Error";
                setTimeout(() => updateDisplay(), 1000);
                return;
            }
            result = prev / current; break;
        default: return;
    }
    
    currentInput = result.toString();
    if (currentInput.includes(".")) {
        currentInput = parseFloat(currentInput).toString();
    }
    previousInput = null;
    currentOperator = null;
    waitingForOperand = true;
    updateDisplay();
}

// Event Listeners
document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-number]").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            inputDigit(btn.getAttribute("data-number"));
        });
    });
    
    document.querySelectorAll("[data-decimal]").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            inputDecimal();
        });
    });
    
    document.querySelectorAll("[data-operator]").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            performOperation(btn.getAttribute("data-operator"));
        });
    });
    
    const equalsBtn = document.querySelector("[data-action='equals']");
    if (equalsBtn) equalsBtn.addEventListener("click", (e) => { e.preventDefault(); calculate(); });
    
    const clearBtn = document.querySelector("[data-action='clear']");
    if (clearBtn) clearBtn.addEventListener("click", () => clearAll());
    
    const deleteBtn = document.querySelector("[data-action='delete']");
    if (deleteBtn) deleteBtn.addEventListener("click", () => deleteLast());
    
    const negateBtn = document.querySelector("[data-action='negate']");
    if (negateBtn) negateBtn.addEventListener("click", () => negate());
    
    const percentBtn = document.querySelector("[data-action='percent']");
    if (percentBtn) percentBtn.addEventListener("click", () => percent());
});

// Keyboard Support
window.addEventListener("keydown", (e) => {
    const key = e.key;
    if (/[0-9]/.test(key)) { e.preventDefault(); inputDigit(key); }
    else if (key === ".") { e.preventDefault(); inputDecimal(); }
    else if (key === "+") { e.preventDefault(); performOperation("add"); }
    else if (key === "-") { e.preventDefault(); performOperation("subtract"); }
    else if (key === "*") { e.preventDefault(); performOperation("multiply"); }
    else if (key === "/") { e.preventDefault(); performOperation("divide"); }
    else if (key === "%") { e.preventDefault(); percent(); }
    else if (key === "Enter" || key === "=") { e.preventDefault(); calculate(); }
    else if (key === "Backspace") { e.preventDefault(); deleteLast(); }
    else if (key === "Escape") { e.preventDefault(); clearAll(); }
});