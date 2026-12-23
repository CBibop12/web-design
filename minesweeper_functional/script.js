const gameState = {
  rows: 10,
  cols: 10,
  minesCount: 15,
  status: 'process',
  gameTime: 0,
  timerId: null,
};

let field = [];

function generateField(rows, cols, minesCount) {
  const newField = [];
  for (let row = 0; row < rows; row++) {
    newField.push([]);
    for (let col = 0; col < cols; col++) {
      newField[row].push({ type: 'empty', neighborMines: 0, state: 'closed' });
    }
  }

  let placed = 0;
  while (placed < minesCount) {
    const cell = newField[Math.floor(Math.random() * rows)][Math.floor(Math.random() * cols)];
    if (cell.type === 'empty') {
      cell.type = 'mine';
      placed++;
    }
  }

  return newField;
}

function getNeighbours(row, col) {
  const neighbours = [];
  for (let r = row - 1; r <= row + 1; r++) {
    for (let c = col - 1; c <= col + 1; c++) {
      const isInside = r >= 0 && r < gameState.rows && c >= 0 && c < gameState.cols;
      if (isInside && (r !== row || c !== col)) {
        neighbours.push([r, c]);
      }
    }
  }
  return neighbours;
}

function countNeighbourMines() {
  for (let row = 0; row < gameState.rows; row++) {
    for (let col = 0; col < gameState.cols; col++) {
      if (field[row][col].type === 'empty') {
        field[row][col].neighborMines = getNeighbours(row, col)
          .filter(([r, c]) => field[r][c].type === 'mine').length;
      }
    }
  }
}

function openCell(row, col) {
  const cell = field[row][col];
  if (gameState.status !== 'process' || cell.state !== 'closed') return;

  cell.state = 'opened';

  if (cell.type === 'mine') {
    finishGame('lose');
    return;
  }

  if (cell.neighborMines === 0) {
    getNeighbours(row, col).forEach(([r, c]) => openCell(r, c));
  }

  checkWin();
}

function toggleFlag(row, col) {
  const cell = field[row][col];
  if (gameState.status !== 'process') return;

  if (cell.state === 'flagged') {
    cell.state = 'closed';
  } else if (cell.state === 'closed' && getFlagsLeft() > 0) {
    cell.state = 'flagged';
  }
}

function getFlagsLeft() {
  return gameState.minesCount - field.flat().filter((cell) => cell.state === 'flagged').length;
}

function checkWin() {
  const isWin = field.flat().every((cell) => cell.type === 'mine' || cell.state === 'opened');
  if (isWin) finishGame('win');
}

function finishGame(status) {
  gameState.status = status;
  clearInterval(gameState.timerId);
}

function startTimer() {
  clearInterval(gameState.timerId);
  gameState.gameTime = 0;
  gameState.timerId = setInterval(() => {
    gameState.gameTime++;
    renderInfo();
  }, 1000);
}

function startGame() {
  gameState.status = 'process';
  field = generateField(gameState.rows, gameState.cols, gameState.minesCount);
  countNeighbourMines();
  startTimer();
  render();
}

const board = document.getElementById('board');
const messages = { process: '', win: 'Перемога!', lose: 'Поразка!' };

function renderBoard() {
  board.innerHTML = '';
  board.style.gridTemplateColumns = `repeat(${gameState.cols}, 32px)`;

  field.forEach((cells, row) => {
    cells.forEach((cell, col) => {
      const element = document.createElement('div');
      element.className = `cell ${cell.state}`;

      if (cell.state === 'flagged') {
        element.textContent = '🚩';
      } else if (cell.type === 'mine' && gameState.status === 'lose') {
        element.classList.add('mine');
        element.textContent = '💣';
      } else if (cell.state === 'opened' && cell.neighborMines > 0) {
        element.classList.add(`n${cell.neighborMines}`);
        element.textContent = cell.neighborMines;
      }

      element.addEventListener('click', () => {
        openCell(row, col);
        render();
      });
      element.addEventListener('contextmenu', (event) => {
        event.preventDefault();
        toggleFlag(row, col);
        render();
      });

      board.append(element);
    });
  });
}

function renderInfo() {
  document.getElementById('flags').textContent = getFlagsLeft();
  document.getElementById('timer').textContent = gameState.gameTime;
  document.getElementById('message').textContent = messages[gameState.status];
}

function render() {
  renderBoard();
  renderInfo();
}

document.getElementById('restart').addEventListener('click', startGame);
startGame();
