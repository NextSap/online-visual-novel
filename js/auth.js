const authScreen = document.getElementById("authentication-screen");
const gameScreen = document.getElementById("game-screen");

const usernameInput = document.getElementById("username");
const usernameErrors = document.getElementById("username-errors");
const passwordInput = document.getElementById("password");
const passwordErrors = document.getElementById("password-errors");

const loginButton = document.getElementById("login-button");
loginButton.addEventListener("click", (event) => {
    event.preventDefault();

    if (inputsValidated())
        login(usernameInput.value, passwordInput.value);
});

const logoutButton = document.getElementById("logout-button");
logoutButton.addEventListener("click", handleLogoutClick);

let authenticated = false;

window.addEventListener("load", () => updateAuth())

function setAuthenticated(isAuthenticated) {
    authenticated = isAuthenticated;
    toggleAuthContainer();
}

function login(username, password) {
    const xhr = new XMLHttpRequest();

    xhr.onreadystatechange = function () {
        processLogin(xhr);
    };

    xhr.open("POST", "php/auth/login.php");
    xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

    const params = new URLSearchParams();
    params.append("username", username);
    params.append("password", password);

    xhr.send(params.toString());
}

function processLogin(xhr) {
    if (xhr.readyState < 4) {
        toggleButton(loginButton, true, "Process login...");
    } else {
        if (xhr.status === 200 || xhr.status === 201) {
            setAuthenticated(true);
        } else {
            const response = JSON.parse(xhr.responseText);
            passwordErrors.textContent = response.message;
        }
        toggleButton(loginButton, false, "Login");
    }
}

function handleLogoutClick() {
    // Preventing a save if the user hasn't answered the question yet
    if (gameManager.isInMenu()) {
        alert("You can't logout before answering the question.")
        return;
    }

    gameManager.saveGameState();

    const xhr = new XMLHttpRequest();

    xhr.onreadystatechange = function () {
        if (xhr.readyState < 4) {
            toggleButton(logoutButton, true, "PROCESS LOGOUT...");
        } else {
            setAuthenticated(false);
            toggleButton(logoutButton, false, "LOGOUT");
            gameManager.resetGameContainer();
        }
    }

    xhr.open("GET", "php/auth/logout.php");
    xhr.send();
}

/**
 * Update authenticated sate
 */
function updateAuth() {
    const xhr = new XMLHttpRequest();

    xhr.onreadystatechange = function () {
        if (xhr.readyState < 4) {
            hideAllScreens();
        } else {
            const response = JSON.parse(xhr.responseText);
            setAuthenticated(response.auth);
        }
    };

    xhr.open("GET", "php/auth/isauth.php");
    xhr.send();
}

function hideAllScreens() {
    authScreen.style.display = "none";
    gameScreen.style.display = "none";
}

function toggleAuthContainer() {
    if (authenticated) {
        authScreen.style.display = "none";
        gameScreen.style.display = "flex";
        // If not able to load a save, fetch next line
        gameManager.loadSave((isLoaded) => {
            if (!isLoaded)
                gameManager.nextLine();
        });
    } else {
        authScreen.style.display = "flex";
        gameScreen.style.display = "none";
    }
    usernameInput.value = "";
    passwordInput.value = "";
}

/**
 * Inputs validation
 * @returns {boolean} - false if one of the inputs is not valid
 */
function inputsValidated() {
    usernameInput.value = usernameInput.value.trim();
    passwordInput.value = passwordInput.value.trim();

    const isUsernameValid = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,50}$/.test(usernameInput.value);
    const isPasswordValid = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,50}$/.test(passwordInput.value);

    usernameErrors.textContent = isUsernameValid ? "" : "Username is not a valid email address (50 characters max)"
    passwordErrors.textContent = isPasswordValid ? "" : "Password is not valid (8 characters minimum and 50 max, 1 capital letter, 1 lowercase letter, 1 special character)"

    return isUsernameValid && isPasswordValid;
}