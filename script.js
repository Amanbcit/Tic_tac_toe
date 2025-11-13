// Variables for the game logic.
const xClass = "x";
const oClass = "o";
let isXTurn = true;
let isPcPlaying = false;
let difficultyMode = 0.3;

// Score tracking
let scores = {
  x: 0,
  o: 0,
  draw: 0,
};

// DOM elements
const resetBtn = document.getElementById("resetBtn");
const cellElements = document.querySelectorAll("[data-cell]");
const board = document.getElementById("board");
const gameScreen = document.getElementById("main");

// Mode slection elements
const playAgainBtn = document.getElementById("playAgainBtn");
const changeModeBtn = document.getElementById("changeModeBtn");
const modeSelection = document.getElementById("mode-selection");
const vsPlayerBtn = document.getElementById("vsPlayerBtn");
const vsComputerBtn = document.getElementById("vsComputerBtn");
const eMode = document.getElementById("easy");
const mMode = document.getElementById("medium");
const hMode = document.getElementById("hard");
const difficulty = document.querySelector(".difficulty");

// Score-tab elements
const xScoreElement = document.getElementById("xScore");
const oScoreElement = document.getElementById("oScore");
const drawScoreElement = document.getElementById("drawScore");
const oLabel = document.getElementById("oLabel");

// Event Listeners
vsPlayerBtn.addEventListener("click", () => startMode(false));
vsComputerBtn.addEventListener("click", () => startMode(true));
resetBtn.addEventListener("click", startGame);
playAgainBtn.addEventListener("click", startGame);
changeModeBtn.addEventListener("click", changeMode);

// All possible winning index combinations
const winCombos = [
  // Rows
  [0, 1, 2, 3],
  [4, 5, 6, 7],
  [8, 9, 10, 11],
  [12, 13, 14, 15],

  // Columns
  [0, 4, 8, 12],
  [1, 5, 9, 13],
  [2, 6, 10, 14],
  [3, 7, 11, 15],

  // Diagonals
  [0, 5, 10, 15],
  [3, 6, 9, 12],
];

function startMode(vsAI) {
  isPcPlaying = vsAI;

  if (isPcPlaying) {
    // Show difficulty selection
    difficulty.style.display = "flex";
    
    // Event listeners for difficulty - each one STARTS the game
    eMode.addEventListener("click", () => {
      difficultyMode = 0.6; // Easy
      startGameWithDifficulty();
    });

    mMode.addEventListener("click", () => {
      difficultyMode = 0.4; // Medium
      startGameWithDifficulty();
    });

    hMode.addEventListener("click", () => {
      difficultyMode = 0.3; // Hard (or 0 for unbeatable)
      startGameWithDifficulty();
    });
    
  } else {
    // Player vs Player - start immediately
    modeSelection.style.display = "none";
    gameScreen.style.display = "block";
    oLabel.textContent = "Player O";

    scores = { x: 0, o: 0, draw: 0 };
    updateScoreboard();
    startGame();
  }
}

// helper function for difficulty choice 
function startGameWithDifficulty() {
  difficulty.style.display = "none";
  gameScreen.style.display = "block";
  oLabel.textContent = "AI";
  modeSelection.style.display ="none"; 
  scores = { x: 0, o: 0, draw: 0 };
  updateScoreboard();
  startGame();
}

function startGame() {
  isXTurn = true;
  cellElements.forEach((c) => {
    c.classList.remove(xClass);
    c.classList.remove(oClass);
    c.removeEventListener("click", clickHandler);
    c.addEventListener("click", clickHandler, { once: true });
  });
  addHover();
  document.querySelector(".alert-txt").classList.remove("show");
}

// Handling the click on a cell
function clickHandler(e) {
  const cell = e.target;
  const currentClass = isXTurn ? xClass : oClass;

  // Place the mark
  placeMark(cell, currentClass);

  // Check for win
  if (isWin(currentClass)) {
    gameOver(false, currentClass);
    return;
  }

  // Check for draw
  if (isDraw()) {
    gameOver(true, null);
    return;
  }
  // Switch turns
  turnSwitch();
  // Add hover class
  addHover();

  if (isPcPlaying && !isXTurn) {
    setTimeout(computeMove, 500);
  }
}

// Fill in the cell with X or O
function placeMark(cell, currentClass) {
  cell.classList.add(currentClass);
}

// Switching the turn to opponent
function turnSwitch() {
  isXTurn = !isXTurn;
}

// Hover class for better UX
function addHover() {
  board.classList.remove(xClass);
  board.classList.remove(oClass);

  if (isXTurn) {
    board.classList.add(xClass);
  } else {
    board.classList.add(oClass);
  }
}

// Check for win
function isWin(currentClass) {
  return winCombos.some((combo) =>
    combo.every((i) => cellElements[i].classList.contains(currentClass))
  );
}

// Check for draw
function isDraw() {
  return [...cellElements].every(
    (cell) => cell.classList.contains(xClass) || cell.classList.contains(oClass)
  );
}

// Updates the scoreboard
function updateScoreboard() {
  xScoreElement.textContent = scores.x;
  oScoreElement.textContent = scores.o;
  drawScoreElement.textContent = scores.draw;
}

// Change game mode
function changeMode() {
  gameScreen.style.display = "none";
  modeSelection.style.display = "flex";
}

// GameOver
function gameOver(draw, winner) {
  if (draw) {
    scores.draw++;
    document.querySelector("[data-alert-txt]").innerHTML = "It's a Draw!";
  } else {
    if (winner === xClass) {
      scores.x++;
      document.querySelector("[data-alert-txt]").innerHTML = "X Won!";
    } else {
      scores.o++;
      const winnerName = isPcPlaying ? "AI" : "O";
      document.querySelector(
        "[data-alert-txt]"
      ).innerHTML = `${winnerName} Won!`;
    }
  }
  updateScoreboard();
  document.querySelector(".alert-txt").classList.add("show");
}

/*********** MiniMax Algorithm to find out the best optimal move **********/

function getBestMove() {
  let bestScore = -Infinity;
  let bestMove = 0;

  for (let i = 0; i < cellElements.length; i++) {
    // Check if the cell is empty for a potential move
    if (
      !cellElements[i].classList.contains(xClass) &&
      !cellElements[i].classList.contains(oClass)
    ) {
      // If empty make the move
      cellElements[i].classList.add(oClass);

      // Evaluate the score
      let score = minimax(0, false);

      // Undo the move, just checking the outcome at this point
      cellElements[i].classList.remove(oClass);

      // Update the bestMove
      if (score > bestScore) {
        bestScore = score;
        bestMove = i; // Grabbing the index for best evaluated move
      }
    }
  }
  return bestMove;
}

function minimax(depth, isMaxturn) {
  if(depth > 3){return 0;} // Reducing the depth it explores, to 3360 positions for every move
  if (isWin(oClass)) {
    return 10 - depth;
  }
  if (isWin(xClass)) {
    return depth - 10;
  }
  if (isDraw()) {
    return 0;
  }

  // isMaxturn means, is it pc's turn, because pc will try to maximize its advantage hence the name
  if (isMaxturn) {
    // Start with worst possible outcome
    let bestScore = -Infinity;

    for (let i = 0; i < cellElements.length; i++) {
      // Check if the cell is empty for a potential move
      if (
        !cellElements[i].classList.contains(xClass) &&
        !cellElements[i].classList.contains(oClass)
      ) {
        // If empty make the move
        cellElements[i].classList.add(oClass);

        // Evaluate the score and see how deep we are in the move evaluation
        let score = minimax(depth + 1, false);
        cellElements[i].classList.remove(oClass);
        bestScore = Math.max(score, bestScore);
      }
    }
    return bestScore;
  }

  // Evaluating opponent's move
  else {
    // Start with best possible outcome
    let bestScore = Infinity;

    for (let i = 0; i < cellElements.length; i++) {
      if (
        !cellElements[i].classList.contains(xClass) &&
        !cellElements[i].classList.contains(oClass)
      ) {
        // If empty make the move
        cellElements[i].classList.add(xClass);

        // Evaluate the score and see how deep we are in the move evaluation
        let score = minimax(depth + 1, true);
        cellElements[i].classList.remove(xClass);
        bestScore = Math.min(score, bestScore);
      }
    }
    return bestScore;
  }
}

function computeMove() {
 if (Math.random() < difficultyMode) {
    const emptyCells = [...cellElements].filter(cell => 
      !cell.classList.contains(xClass) && !cell.classList.contains(oClass)
    );
    const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    placeMark(randomCell, oClass);
  } else {
    // Smart move
    const bestMove = getBestMove();
    const cell = cellElements[bestMove];
    placeMark(cell, oClass);
  }

  // Check for win
  if (isWin(oClass)) {
    gameOver(false, oClass);
    return;
  }
  
  // Check for draw
  if (isDraw()) {
    gameOver(true);
    return;
  }
  
  // Switch back to player
  turnSwitch();
  addHover();
}
