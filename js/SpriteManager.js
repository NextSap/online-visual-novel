class SpriteManager {
    constructor() {
        this._spriteElementList = {};
    }

    /**
     * Get sprite or create it if it doesn't exist
     * @param tag
     * @returns {HTMLImageElement}
     */
    getSprite(tag) {
        let spriteElement;

        if (this._spriteElementList[tag]) {
            spriteElement = this._spriteElementList[tag];
        } else {
            spriteElement = this.#createSprite(tag);
            this._spriteElementList[tag] = spriteElement;
        }

        return spriteElement;
    }

    /**
     * Create a sprite element
     * @param tag {string}
     * @returns {HTMLImageElement}
     * @private
     */
    #createSprite(tag) {
        const spriteElement = document.createElement("img");
        spriteElement.id = tag;
        return spriteElement;
    }

    /**
     * Remove a sprite from DOM and delete it from spriteElementList
     * @param tag
     */
    removeSprite(tag) {
        if (this._spriteElementList[tag]) {
            this._spriteElementList[tag].remove(); // Accès direct au nœud HTML
            delete this._spriteElementList[tag];
        }
    }

    /**
     * Remove all sprites of spriteElementList
     */
    clearAll() {
        Object.keys(this._spriteElementList).forEach(tag => this.removeSprite(tag));
    }

    /**
     *
     * @returns {number} - Length of spriteElementList
     */
    length() {
        return Object.keys(this._spriteElementList).length;
    }

    /**
     * Apply a style to a sprite
     * @param sprite
     * @param src
     * @param zIndex
     * @param width
     * @param height
     * @param pos
     */
    style(sprite, src, zIndex, width, height, pos) {
        sprite.src = getResources("images/" + src);
        sprite.style.zIndex = zIndex;
        sprite.style.position = "absolute";
        sprite.style.left = `${(pos / 800) * 800 - (width / 2)}px`;
        sprite.width = width;
        sprite.height = height;
    }
}