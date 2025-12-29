const characterElement = document.getElementById('character');
const textElement = document.getElementById('text');
const backgroundElement = document.getElementById('background');
const loaderElement = document.getElementById('loader');
const letterElement = document.getElementById('letter');

const getResources = (url) => `../resources/${url}`

/**
 * Display the character name
 * @param name {string}
 * @param color {string}
 */
function setCharacterName(name, color) {
    characterElement.style.color = color;
    characterElement.innerHTML = name;

    characterElement.style.display = name.length === 0 ? "none" : "block";
}

/**
 *
 * @param text {string}
 * @param innerHTML {boolean}
 */
function setText(text, innerHTML = false) {
    innerHTML ? textElement.innerHTML = text : textElement.innerText = text;
}

/**
 *
 * @param url {string}
 */
function setBackground(url) {
    backgroundElement.style.backgroundImage = `url('${getResources("images/" + url)}')`;
}

function displayLoader() {
    loaderElement.style.display = "block";
}

function hideLoader() {
    loaderElement.style.display = "none";
}

/**
 * Create an HTMLElement
 * @param tagName {string}
 * @param className {string}
 * @returns {HTMLElement}
 */
function createElement(tagName, className) {
    const element = document.createElement(tagName);
    element.className = className;

    return element;
}

/**
 * Display letter (line type 5)
 * @param text {string}
 */
function displayLetter(text) {
    letterElement.style.display = "flex";
    letterElement.innerHTML = text.replaceAll("\\n", "<br>");
    letterElement.onclick = function () {
        hideLetter();
    }
}

function hideLetter() {
    letterElement.innerText = "";
    letterElement.style.display = "none";
}

/**
 *
 * @param element {HTMLElement}
 */
function backgroundAppendChild(element) {
    backgroundElement.appendChild(element);
}

/**
 * Change text and enable/disable
 * @param button
 * @param isProcessing
 * @param text
 */
function toggleButton(button, isProcessing, text) {
    button.disabled = isProcessing;
    button.innerText = text
}

/**
 * Create a div element for save
 * @param save
 * @returns {HTMLElement}
 */
function createSaveElement(save) {
    const saveElement = createElement('div', 'save-element');

    const nameElement = document.createElement('p');
    nameElement.innerText = "Name: " + (save.name ? save.name : "x");
    saveElement.appendChild(nameElement);

    const dateElement = document.createElement('p');
    dateElement.innerText = "Date: " + save.creationdate.split('.')[0];
    saveElement.appendChild(dateElement);

    saveElement.addEventListener('click', () => {
        gameManager.loadSave(() => {
        }, save.id);
    })

    return saveElement;
}

/**
 * Remove all child of a dom parent
 * @param parent
 */
function removeAllChild(parent) {
    while (parent.firstChild)
        parent.removeChild(parent.firstChild);
}