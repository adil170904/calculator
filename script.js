const currentEl = document.getElementById("current");
const historyEl = document.getElementById("history");

let current = "0";      // number being typed
let previous = null;    // left operand
let operator = null;
let justEvaluated = false;

const symbols = {"+": "+", "-": "\u2212", "*": "\u00d7", "/": "\u00f7"};

function update() {
  currentEl.textContent = current;
  historyEl.textContent = previous !== null && operator ? `${previous} ${symbols[operator]}` : "";
}

function inputNumber(n) {
  if (current === "Error") current = "0";
  if (justEvaluated) { current = "0"; justEvaluated = false; }
  current = current === "0" ? n : current + n;
  update();
}

function inputDot() {
  if (justEvaluated) { current = "0"; justEvaluated = false; }
  if (!current.includes(".")) current += ".";
  update();
}

function compute(a, b, op) {
  a = parseFloat(a); b = parseFloat(b);
  let r;
  if (op === "+") r = a + b;
  else if (op === "-") r = a - b;
  else if (op === "*") r = a * b;
  else if (op === "/") { if (b === 0) return "Error"; r = a / b; }
  return String(parseFloat(r.toPrecision(12)));
}

function chooseOperator(op) {
  if (current === "Error") return;
  if (operator && !justEvaluated && previous !== null) {
    previous = compute(previous, current, operator);
    if (previous === "Error") { clearAll(); current = "Error"; update(); return; }
  } else {
    previous = current;
  }
  operator = op;
  current = "0";
  justEvaluated = false;
  update();
}

function equals() {
  if (!operator || previous === null) return;
  const res = compute(previous, current, operator);
  historyEl.textContent = `${previous} ${symbols[operator]} ${current} =`;
  current = res;
  previous = null;
  operator = null;
  justEvaluated = true;
  currentEl.textContent = current;
}

function clearAll() {
  current = "0"; previous = null; operator = null; justEvaluated = false;
  update();
}

function del() {
  if (justEvaluated || current === "Error") { clearAll(); return; }
  current = current.length > 1 ? current.slice(0, -1) : "0";
  update();
}

function percent() {
  if (current === "Error") return;
  current = String(parseFloat(current) / 100);
  update();
}

document.querySelector(".keys").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.num !== undefined) inputNumber(b.dataset.num);
  else if (b.dataset.op) chooseOperator(b.dataset.op);
  else {
    const a = b.dataset.action;
    if (a === "dot") inputDot();
    else if (a === "equals") equals();
    else if (a === "clear") clearAll();
    else if (a === "delete") del();
    else if (a === "percent") percent();
  }
});

// Keyboard support (bonus)
document.addEventListener("keydown", e => {
  if (e.key >= "0" && e.key <= "9") inputNumber(e.key);
  else if (["+", "-", "*", "/"].includes(e.key)) { e.preventDefault(); chooseOperator(e.key); }
  else if (e.key === "." ) inputDot();
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); equals(); }
  else if (e.key === "Backspace") del();
  else if (e.key === "Escape" || e.key.toLowerCase() === "c") clearAll();
  else if (e.key === "%") percent();
});
