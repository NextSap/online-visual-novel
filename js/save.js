const createSaveButton = document.getElementById('create-save-button');
const createSaveContainer = document.getElementById('create-save-container');
const saveButton = document.getElementById('save-button')
const nameInput = document.getElementById('save-name-input')
const loadSaveButton = document.getElementById('load-save-button');
const loadSaveContainer = document.getElementById('load-save-container');

createSaveButton.addEventListener('click', () => toggleCreateSaveContainer());

let isCreateSaveContainerVisible = false;

function toggleCreateSaveContainer() {
    createSaveContainer.style.display = isCreateSaveContainerVisible ? "flex" : "none";
    isCreateSaveContainerVisible = !isCreateSaveContainerVisible;
}

saveButton.addEventListener('click', () => {
    const name = nameInput.value.trim() === "" ? null : nameInput.value.trim();

    gameManager.createSave(name);
    nameInput.value = "";

    toggleCreateSaveContainer();
})

loadSaveButton.addEventListener('click', () => toggleLoadSaveContainer());

let isLoadSaveContainerVisible = false;

function toggleLoadSaveContainer() {
    removeAllChild(loadSaveContainer);

    if (isLoadSaveContainerVisible)
        gameManager.getSaves();

    loadSaveContainer.style.display = isLoadSaveContainerVisible ? "flex" : "none";
    isLoadSaveContainerVisible = !isLoadSaveContainerVisible;
}