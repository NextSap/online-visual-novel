class GameManager {
    constructor() {
        this._isTextVisible = true;
        this._canFetchNextLine = true;
        this._isInMenu = false;
        this._spriteManager = new SpriteManager();
    }

    isTextVisible() {
        return this._isTextVisible;
    }

    canFetchNextLine() {
        return this._canFetchNextLine;
    }

    isInMenu() {
        return this._isInMenu;
    }

    getSpriteManager() {
        return this._spriteManager;
    }

    setCanFetchNextLine(canFetchNextLine) {
        this._canFetchNextLine = canFetchNextLine;
    }

    setIsInMenu(isInMenu) {
        this._isInMenu = isInMenu;
    }

    toggleIsTextVisible() {
        this._isTextVisible = !this._isTextVisible;
    }

    /**
     * Fetch the next line
     * @param retry {number} Amount of retry in case of request failure
     */
    nextLine(retry = 3) {
        if (!this.canFetchNextLine() || !this.isTextVisible()) return;

        this.setCanFetchNextLine(false);

        const xhr = new XMLHttpRequest();

        xhr.timeout = 4000;

        xhr.ontimeout = () => {
            this.setCanFetchNextLine(true);
            if (retry > 0)
                this.nextLine(retry - 1);
        }

        xhr.onreadystatechange = () => {
            this.#processLine(xhr);
        };

        xhr.open("GET", "php/game/seqtext.php");
        xhr.send();
    }

    /**
     * Process the line depending on the line type
     * @param xhr {XMLHttpRequest}
     */
    #processLine(xhr) {
        if (xhr.readyState < 4) {
            displayLoader();
        } else {
            const response = JSON.parse(xhr.responseText);

            hideLoader();
            hideLetter();

            this.setCanFetchNextLine(true);

            switch (response.type) {
                case 1:
                    this.#handleResponseType1(response.character, response.text_color, response.text);
                    break;
                case 2:
                    this.#handleResponseType2(response.image_name);
                    this.nextLine();
                    break;
                case 3:
                    this.#handleResponseType3(response.tag, response.image_name, response.z, response.width, response.height, response.pos);
                    this.nextLine();
                    break;
                case 4:
                    this.#handleResponseType4(response.tag);
                    this.nextLine();
                    break;
                case 5:
                    this.#handleResponseType5(response.text);
                    break;
                case 6:
                    this.#handleResponseType6(response.text);
                    break;
                case 7: // QCM
                    this.#handleResponseType7(response.qcm);
                    break;
                case 8: // PASS
                    this.nextLine();
                    break;
            }
        }
    }

    #handleResponseType1(character, text_color, text) {
        setCharacterName(character, text_color);
        setText(text);
    }

    #handleResponseType2(image_name) {
        setBackground(image_name);
        this.getSpriteManager().clearAll();
    }

    #handleResponseType3(tag, image_name, z, width, height, pos) {
        if (tag === "bg") {
            setBackground(image_name);
            return;
        }

        const spriteElement = this.getSpriteManager().getSprite(tag);

        this.getSpriteManager().style(
            spriteElement,
            image_name,
            `${(parseInt(z) * 10) + this.getSpriteManager().length()}`,
            width,
            height,
            pos
        );

        backgroundAppendChild(spriteElement);
    }

    #handleResponseType4(tag) {
        this.getSpriteManager().removeSprite(tag);
    }

    #handleResponseType5(text) {
        displayLetter(text);
    }

    #handleResponseType6(text) {
        setText(text, true);
    }

    #handleResponseType7(qcm) {
        this.setCanFetchNextLine(false);
        this.setIsInMenu(true);

        const qcmContainer = createElement('div', 'qcm-container');
        qcmContainer.id = "qcm-container"

        setText(qcm.qtext);

        if (qcm.qid != null) {
            setCharacterName(qcm.character.name, qcm.character.color);
        } else {
            setCharacterName("", "");
        }

        const options = [qcm.opt1, qcm.opt2, qcm.opt3, qcm.opt4].filter(opt => opt !== "");

        options.forEach((opt, index) => {
            const optionDiv = createElement('div', 'option');
            optionDiv.innerText = opt.toString();

            optionDiv.onclick = (event) => {
                event.stopPropagation();
                this.#submitQcmAnswer(index + 1, qcmContainer);
            }

            qcmContainer.appendChild(optionDiv);
        })

        backgroundAppendChild(qcmContainer);
    }

    /**
     * Submit qcm answer then remove the qcm container and fetch next line
     * @param choice {number} Index of the chosen option (menu)
     * @param qcmContainer {HTMLElement}
     */
    #submitQcmAnswer(choice, qcmContainer) {
        const xhr = new XMLHttpRequest();

        xhr.open("POST", "php/game/qcm-answer.php");
        xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        xhr.onreadystatechange = () => {
            if (xhr.readyState === 4) {
                qcmContainer.remove();
                this.setIsInMenu(false);
                this.setCanFetchNextLine(true);
                this.nextLine();
            }
        }

        const params = new URLSearchParams();
        params.append("qcmAnswer", encodeURIComponent(choice));

        xhr.send(params.toString());
    }

    /**
     * Fetch all saves
     */
    getSaves() {
        const xhr = new XMLHttpRequest();

        xhr.open("GET", "php/save/get-all-saves.php");

        xhr.onreadystatechange = () => {
            if (xhr.readyState === 4 && xhr.status === 200) {
                const saves = JSON.parse(xhr.responseText);
                saves.response.sort((a, b) => a.creationdate < b.creationdate);

                saves.response.forEach(save => {
                    const saveElement = createSaveElement(save);
                    loadSaveContainer.appendChild(saveElement);
                })
            }
        }

        xhr.send();
    }

    /**
     * Create a save
     * @param name
     */
    createSave(name) {
        const xhr = new XMLHttpRequest();

        xhr.open("POST", "php/save/create-save.php");
        xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        if (name) {
            const params = new URLSearchParams();
            params.append("name", name);

            xhr.send(params.toString());
        } else {
            xhr.send();
        }

    }

    /**
     * Save user account gamestate
     */
    saveGameState() {
        const xhr = new XMLHttpRequest();

        xhr.open("POST", "php/save/save-gamestate.php");
        xhr.send();
    }

    /**
     * Load a save
     * @param callback {function(boolean)} True if a save has been loaded
     * @param id {number} Id of the save (if id=-1, user account gamestate is loaded)
     */
    loadSave(callback, id = -1) {
        const xhr = new XMLHttpRequest();

        xhr.open("POST", "php/save/load-save.php");
        xhr.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");

        xhr.onreadystatechange = () => {
            if (xhr.readyState === 4) {
                try {
                    const response = JSON.parse(xhr.responseText);

                    if (response.text != null && response.background != null && response.sprites != null) {
                        this.#handleResponseType1(response.text.character, response.text.text_color, response.text.text);
                        this.#handleResponseType2(response.background.image_name);
                        for (const tag in response.sprites) {
                            const sprite = response.sprites[tag];
                            this.#handleResponseType3(sprite.tag, sprite.image_name, sprite.z, sprite.width, sprite.height, sprite.pos);
                        }
                        callback(true);
                    } else {
                        callback(false);
                    }
                } catch (e) {
                    callback(false);
                }
            }
        }

        const params = new URLSearchParams();
        params.append("id", encodeURIComponent(id));

        xhr.send(params.toString());
    }

    /**
     * Reset game container (remove sprites, characterName, text, background and qcm)
     */
    resetGameContainer() {
        this.getSpriteManager().clearAll();
        setCharacterName("", "");
        setText("");
        setBackground("")
        if (document.getElementById('qcm-container'))
            document.getElementById('qcm-container').remove();
    }
}