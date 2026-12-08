/* ============================================================
   Calculator logic
   No eval() and no new Function() — every operation is a
   plain, explicit function.
   ============================================================ */

/* ---------- Basic math operators ---------- */

function add(a, b) {
  return a + b;
}

function subtract(a, b) {
  return a - b;
}

function multiply(a, b) {
  return a * b;
}

function divide(a, b) {
  if (b === 0) {
    throw new CalcError("Divide by zero? Bold. I can't do that. 🙃");
  }
  return a / b;
}

/* ---------- Custom error so we can show friendly messages ---------- */

class CalcError extends Error {}

/* ---------- Operate: takes an operator and two numbers ---------- */

function operate(operator, a, b) {
  switch (operator) {
    case "+":
      return add(a, b);
    case "-":
      return subtract(a, b);
    case "*":
      return multiply(a, b);
    case "/":
      return divide(a, b);
    default:
      throw new CalcError("Unknown operator.");
  }
}

/* ============================================================
   Calculator state
   ============================================================ */

const MAX_DIGITS = 12;

let firstNumber = null; // string while the user is typing
let operator = null; // "+", "-", "*", "/" or null
let secondNumber = null; // string while the user is typing

let waitingForSecondOperand = false; // true right after an operator is chosen
let justEvaluated = false; // true right after "="
let errorState = false;
let errorMessage = "";

/* ---------- DOM ---------- */

const displayEl = document.getElementById("display");
const buttons = Array.from(document.querySelectorAll("button"));
const decimalButton = document.querySelector('[data-action="decimal"]');
const operatorButtons = Array.from(document.querySelectorAll("[data-operator]"));

/* ============================================================
   Display helpers
   ============================================================ */

function formatResult(value) {
  if (!Number.isFinite(value) || Number.isNaN(value)) {
    throw new CalcError("That result is out of this world. 🚀");
  }
  if (value === 0) return "0";

  const abs = Math.abs(value);

  // Very large or very small numbers are shown in exponential form.
  if (abs >= 1e15 || abs < 1e-9) {
    return value
      .toExponential(6)
      .replace(/\.?0+e/, "e")
      .replace("e+", "e");
  }

  // Round long decimals so they don't overflow the display, and get rid
  // of floating point noise such as 0.30000000000000004.
  const rounded = Number(value.toPrecision(12));
  return String(rounded);
}

function currentDisplayText() {
  if (operator !== null && !waitingForSecondOperand) {
    return secondNumber !== null ? secondNumber : "0";
  }
  if (firstNumber !== null) return firstNumber;
  return "0";
}

function render() {
  if (errorState) {
    displayEl.textContent = errorMessage;
    displayEl.classList.add("error");
  } else {
    displayEl.textContent = currentDisplayText();
    displayEl.classList.remove("error");
  }

  // Disable "." if the number being typed already has a decimal point.
  const active = activeNumberForInput();
  decimalButton.disabled =
    errorState || (active !== null && active.includes("."));

  // Highlight the selected operator.
  operatorButtons.forEach((btn) => {
    btn.classList.toggle("active", operator === btn.dataset.operator);
  });
}

/* The string a new digit would be appended to (null means "start fresh"). */
function activeNumberForInput() {
  if (errorState || justEvaluated) return null;
  if (operator === null) return firstNumber;
  return waitingForSecondOperand ? null : secondNumber;
}

/* ============================================================
   State helpers
   ============================================================ */

function resetAll() {
  firstNumber = null;
  operator = null;
  secondNumber = null;
  waitingForSecondOperand = false;
  justEvaluated = false;
  errorState = false;
  errorMessage = "";
}

function enterError(message) {
  errorState = true;
  errorMessage = message;
  firstNumber = null;
  operator = null;
  secondNumber = null;
  waitingForSecondOperand = false;
  justEvaluated = false;
  render();
}

function evaluate(a, op, b) {
  try {
    const result = operate(op, a, b);
    return formatResult(result);
  } catch (err) {
    enterError(err instanceof CalcError ? err.message : "Something went wrong.");
    return null;
  }
}

/* ============================================================
   Input handlers
   ============================================================ */

function appendDigit(current, digit) {
  if (current === null || current === "") return digit;
  // Replace a lone zero instead of building "05".
  if (current === "0") return digit;
  if (current === "-0") return "-" + digit;
  const digitCount = current.replace(/[^0-9]/g, "").length;
  if (digitCount >= MAX_DIGITS) return current;
  return current + digit;
}

function inputDigit(digit) {
  if (errorState) resetAll();

  // A digit after "=" starts a brand-new calculation.
  if (justEvaluated) {
    resetAll();
  }

  if (operator === null) {
    firstNumber = appendDigit(firstNumber, digit);
  } else if (waitingForSecondOperand) {
    secondNumber = digit;
    waitingForSecondOperand = false;
  } else {
    secondNumber = appendDigit(secondNumber, digit);
  }

  render();
}

function inputDecimal() {
  if (errorState) resetAll();
  if (justEvaluated) resetAll();

  if (operator !== null && waitingForSecondOperand) {
    secondNumber = "0.";
    waitingForSecondOperand = false;
  } else if (operator !== null) {
    if (secondNumber === null || secondNumber === "") {
      secondNumber = "0.";
    } else if (!secondNumber.includes(".")) {
      secondNumber += ".";
    }
  } else if (firstNumber === null || firstNumber === "") {
    firstNumber = "0.";
  } else if (!firstNumber.includes(".")) {
    firstNumber += ".";
  }

  render();
}

function inputOperator(nextOperator) {
  if (errorState) return;

  // Two operators in a row: just swap the operator, never evaluate.
  if (operator !== null && waitingForSecondOperand) {
    operator = nextOperator;
    render();
    return;
  }

  // A complete pair is waiting: evaluate it before chaining.
  if (operator !== null && secondNumber !== null) {
    const resultText = evaluate(Number(firstNumber), operator, Number(secondNumber));
    if (resultText === null) return; // error is already on screen
    firstNumber = resultText;
    secondNumber = null;
  } else if (firstNumber === null) {
    firstNumber = "0";
  }

  justEvaluated = false;
  operator = nextOperator;
  waitingForSecondOperand = true;
  render();
}

function equals() {
  if (errorState) return;

  // Only evaluate when we truly have number, operator, number.
  if (operator === null || firstNumber === null || secondNumber === null) {
    return;
  }

  const resultText = evaluate(Number(firstNumber), operator, Number(secondNumber));
  if (resultText === null) return; // error is already on screen

  firstNumber = resultText;
  secondNumber = null;
  operator = null;
  waitingForSecondOperand = false;
  justEvaluated = true;
  render();
}

function backspace() {
  if (errorState) {
    resetAll();
    render();
    return;
  }

  // Backspace after a result clears it.
  if (justEvaluated) {
    resetAll();
    render();
    return;
  }

  // Nothing typed for the second number yet.
  if (operator !== null && waitingForSecondOperand) return;

  if (operator !== null) {
    if (secondNumber === null) return;
    let next = secondNumber.slice(0, -1);
    if (next === "" || next === "-") next = "0";
    secondNumber = next;
  } else {
    if (firstNumber === null) return;
    let next = firstNumber.slice(0, -1);
    if (next === "" || next === "-") next = "0";
    firstNumber = next;
  }

  render();
}

function toggleSign() {
  if (errorState) return;

  if (operator !== null && !waitingForSecondOperand) {
    if (secondNumber === null || secondNumber === "0") return;
    secondNumber = secondNumber.startsWith("-")
      ? secondNumber.slice(1)
      : "-" + secondNumber;
  } else {
    if (firstNumber === null || firstNumber === "0") return;
    firstNumber = firstNumber.startsWith("-")
      ? firstNumber.slice(1)
      : "-" + firstNumber;
  }

  render();
}

function clearAll() {
  resetAll();
  render();
}

/* ============================================================
   Wiring: mouse / touch
   ============================================================ */

function handleButton(btn) {
  if (btn.dataset.digit !== undefined) {
    inputDigit(btn.dataset.digit);
  } else if (btn.dataset.operator) {
    inputOperator(btn.dataset.operator);
  } else {
    switch (btn.dataset.action) {
      case "decimal":
        inputDecimal();
        break;
      case "equals":
        equals();
        break;
      case "clear":
        clearAll();
        break;
      case "backspace":
        backspace();
        break;
      case "sign":
        toggleSign();
        break;
      default:
        break;
    }
  }
}

buttons.forEach((btn) => {
  btn.addEventListener("click", () => handleButton(btn));
});

/* ============================================================
   Keyboard support
   ============================================================ */

function flash(selector) {
  const btn = document.querySelector(selector);
  if (!btn) return;
  btn.classList.add("flash");
  window.setTimeout(() => btn.classList.remove("flash"), 120);
}

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  const key = event.key;
  let handled = true;

  if (/^[0-9]$/.test(key)) {
    inputDigit(key);
    flash(`[data-digit="${key}"]`);
  } else if (key === "." || key === ",") {
    inputDecimal();
    flash('[data-action="decimal"]');
  } else if (key === "+" || key === "-" || key === "*" || key === "/") {
    inputOperator(key);
    flash(`[data-operator="${key}"]`);
  } else if (key === "Enter" || key === "=") {
    equals();
    flash('[data-action="equals"]');
  } else if (key === "Backspace") {
    backspace();
    flash('[data-action="backspace"]');
  } else if (key === "Escape" || key === "Delete") {
    clearAll();
    flash('[data-action="clear"]');
  } else {
    handled = false;
  }

  if (handled) event.preventDefault();
});

/* ---------- Kick things off ---------- */
render();
