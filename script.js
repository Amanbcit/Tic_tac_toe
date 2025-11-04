const xClass = "x";
const oClass = "o";
let isSwitch;
const cellElements = document.querySelectorAll("[data-cell]");

cellElements.forEach((c) => {
  c.addEventListener("click", clickHandler, { once: true });
});

function clickHandler(e) {
  const cell = e.target;
  const currentClass = isSwitch ? oClass : xClass;
  //place the mark
  marker(cell, currentClass);
  //check for win
  //check for draw
  // switch turns
   turnSwitch();
}

function marker(cell, currentClass) 
{
    cell.classList.add(currentClass);
}

function turnSwitch(){
    isSwitch = !isSwitch;
}