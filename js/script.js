/* 
Memory Game
  Fereshteh Aghaarabi 
  A01426237
  set (O)
*/

import { USER_MSG } from "../lang/messages/en/user.js";


// Represents button in the memory game
class MemoryButton {
  constructor(orderNumber, color) {
    this.orderNumber = orderNumber;
    this.color = color;

    this.el = document.createElement("button");
    this.el.className = "memory-btn";
    this.el.textContent = String(this.orderNumber);

    this.el.style.width = "10em";
    this.el.style.height = "5em";
    this.el.style.backgroundColor = this.color;

    this.el.disabled = true;
  }

  enableAbsolutePosition() {
    this.el.style.position = "absolute";
  }

  moveRandomly(playRect) {
    const btnW = this.el.offsetWidth;
    const btnH = this.el.offsetHeight;

    const maxX = Math.max(0, playRect.width - btnW);
    const maxY = Math.max(0, playRect.height - btnH);

    const x = Math.random() * maxX;
    const y = Math.random() * maxY;

    this.el.style.left = `${x}px`;
    this.el.style.top = `${y}px`;
  }

  hideNumber() {
    this.el.textContent = "";
  }

  showNumber() {
    this.el.textContent = String(this.orderNumber);
  }

  enableClick() {
    this.el.disabled = false;
  }

  disableClick() {
    this.el.disabled = true;
  }

  onClick(handler) {
    this.el.addEventListener("click", handler);
  }
}



// Responsible for creating and updating elements
class UI {
  constructor(root) {
    this.root = root;

    this.controls = document.createElement("div");
    this.controls.className = "controls";

    this.label = document.createElement("label");
    this.label.textContent = USER_MSG.LABEL_HOW_MANY;

    this.input = document.createElement("input");
    this.input.type = "number";
    this.input.min = "3";
    this.input.max = "7";
    this.input.value = "3";

    this.goBtn = document.createElement("button");
    this.goBtn.textContent = USER_MSG.BTN_GO;

    this.message = document.createElement("p");
    this.message.textContent = "";

    this.controls.appendChild(this.label);
    this.controls.appendChild(document.createElement("br"));
    this.controls.appendChild(this.input);
    this.controls.appendChild(this.goBtn);
    this.controls.appendChild(this.message);

    this.playArea = document.createElement("div");
    this.playArea.className = "play-area";

    this.root.appendChild(this.controls);
    this.root.appendChild(this.playArea);
  }


// Registers the handler to be callled when clicked 
  onGo(handler) {
    this.goBtn.addEventListener("click", handler);
  }


// Reads selected number of buttons
  getN() {
    return Number(this.input.value);
  }

  showMessage(text) {
    this.message.textContent = text;
  }

  clearButtons() {
    this.playArea.innerHTML = "";
    this.playArea.classList.remove("scramble-mode");
  }

  // Implementation refined with external assistance
  showButtons(buttonObjects) {
    this.clearButtons();
    for (const b of buttonObjects) {
      b.el.style.position = "static";
      b.el.style.left = "";
      b.el.style.top = "";
      this.playArea.appendChild(b.el);
    }
  }

  getPlayRect() {
    return this.playArea.getBoundingClientRect();
  }

  prepareForScramble() {
    this.playArea.classList.add("scramble-mode");
  }
}


// Controls game logic and flow
class AppController {
  constructor(ui) {
    this.ui = ui;
    this.buttons = [];
    this.timers = [];

    this.phase = "idle";      
    this.expectedClick = 1;    
    this.ui.onGo(() => this.handleGo());
  }

  
// Validates user input
  handleGo() {
    const n = this.ui.getN();

    if (!Number.isInteger(n) || n < 3 || n > 7) {
      this.ui.showMessage(USER_MSG.ERROR_RANGE_3_7);
      return;
    }

    this.startNewGame(n);
  }

  startNewGame(n) {
    this.cancelAllTimers();

    this.buttons = [];
    this.phase = "memorize";
    this.expectedClick = 1;

    this.ui.clearButtons();
    this.ui.showMessage(USER_MSG.MSG_WAIT);

    for (let i = 1; i <= n; i++) {
      const btn = new MemoryButton(i, this.randomColor());
      btn.onClick(() => this.handleButtonClick(btn));
      this.buttons.push(btn);
    }

    this.ui.showButtons(this.buttons);

    const waitId = setTimeout(() => {
      this.scrambleButtons(n);
    }, n * 1000);

    this.timers.push(waitId);
  }


  // switches buttons to absolute positioning and moves them randomly
// Implementation refined with external assistance
  scrambleButtons(n) {
    this.phase = "scramble";
    this.ui.prepareForScramble();

    for (const btn of this.buttons) {
      btn.enableAbsolutePosition();
    }

    this.moveAllButtonsOnce();

    let moves = 1;

    // runs the function again and again to move all buttons
    const intervalId = setInterval(() => {
      this.moveAllButtonsOnce();
      moves++;

      if (moves >= n) {
        clearInterval(intervalId);
        this.afterScramble();
      }
    }, 2000);

    this.timers.push(intervalId);
  }

  afterScramble() {
    this.phase = "play";
    this.ui.showMessage(USER_MSG.MSG_PLAY);

    for (const btn of this.buttons) {
      btn.hideNumber();
      btn.enableClick();
    }
  }

  handleButtonClick(btn) {
    if (this.phase !== "play") return;

    // correct click
    if (btn.orderNumber === this.expectedClick) {
      btn.showNumber();         
      btn.disableClick();         
      this.expectedClick++;

      //win condition
      if (this.expectedClick > this.buttons.length) {
        this.endGameWin();
      }

      return;
    }

    //wrong click
    this.endGameLose();
  }

  endGameWin() {
    this.phase = "end";
    this.ui.showMessage(USER_MSG.MSG_WIN);

  
    for (const btn of this.buttons) {
      btn.disableClick();
    }
  }

  endGameLose() {
    this.phase = "end";
    this.ui.showMessage(USER_MSG.MSG_LOSE);

  
    for (const btn of this.buttons) {
      btn.showNumber();
      btn.disableClick();
    }
  }


// Implementation refined with external assistance
  moveAllButtonsOnce() {
    const rect = this.ui.getPlayRect();
    const playRect = { width: rect.width, height: rect.height };

    for (const btn of this.buttons) {
      btn.moveRandomly(playRect);
    }
  }

  cancelAllTimers() {
    for (const id of this.timers) {
      clearTimeout(id);
      clearInterval(id);
    }
    this.timers = [];
  }

  randomColor() {
    const r = Math.floor(Math.random() * 256);
    const g = Math.floor(Math.random() * 256);
    const b = Math.floor(Math.random() * 256);
    return `rgb(${r}, ${g}, ${b})`;
  }
}

const ui = new UI(document.body);
new AppController(ui);
