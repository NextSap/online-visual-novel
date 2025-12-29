const gameManager = new GameManager();

const gameContainer = document.getElementById('game-container');
const hideButton = document.getElementById('show-hide');
const restartButton = document.getElementById('restart');
const textContainer = document.getElementById('text-container');

gameContainer.addEventListener('click', () => gameManager.nextLine());
window.addEventListener('keydown', (event) => {
    if ((event.key === 'Enter' || event.key === " " || event.key === "Spacebar") && authenticated)
        gameManager.nextLine()
});

hideButton.addEventListener('click', () => {
    if (gameManager.isTextVisible()) {
        textContainer.style.display = 'none';
        hideButton.textContent = 'SHOW';
    } else {
        textContainer.style.display = 'block';
        hideButton.textContent = 'HIDE';
    }
    gameManager.toggleIsTextVisible();
});

restartButton.addEventListener('click', () => {
    const xhr = new XMLHttpRequest();

    xhr.onreadystatechange = function () {
        if (xhr.readyState < 4) {
            toggleButton(restartButton, true, "PROCESS RESTART...")
        } else {
            if(xhr.status === 200) {
                gameManager.resetGameContainer();
                gameManager.nextLine();
            }

            toggleButton(restartButton, false, "RESTART")
        }
    };

    xhr.open("GET", "php/save/reset-gamestate.php");
    xhr.send();
})