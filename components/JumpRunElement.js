// import { World } from '../models/world.class.js';
// const GAME_BASE_URL = new URL('../', import.meta.url);
const GAME_BASE_URL = window.location.hostname === 'localhost' ? new URL('http://localhost:5500/') : new URL('/el-pollo-loco/', window.location.origin);
window.gameAssetBase = GAME_BASE_URL.href;

export class JumpRunElement extends HTMLElement {

    /**
     *
     */
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.loaded = false;
    }

    async connectedCallback() {
        if (this.loaded) return;

        try {
            await this.loadGameView();
            this.loaded = true;
        } catch (error) {
            console.error('El Pollo Loco konnte nicht geladen werden:', error);
            this.shadowRoot.innerHTML =
                '<p>Das Spiel konnte leider nicht geladen werden.</p>';
        }
    }

    async loadGameView() {
        const response = await fetch(
            new URL('../index.html', import.meta.url)
        );

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const html = await response.text();

        const parser = new DOMParser();
        const gameDocument = parser.parseFromString(html, 'text/html');

        const stylesheet = document.createElement('link');
        stylesheet.rel = 'stylesheet';
        stylesheet.href = new URL('../style.css', import.meta.url).href;

        this.shadowRoot.appendChild(stylesheet);
        const gameContent = gameDocument.querySelector('#content');

        if (!gameContent) {
            throw new Error('Spielcontainer #content nicht gefunden.');
        }
        const content = gameContent.cloneNode(true);
        content.querySelectorAll('[src]').forEach(element => {
            element.src = new URL(
                element.getAttribute('src'),
                GAME_BASE_URL
            ).href;
        });

        this.shadowRoot.appendChild(content);
        window.gameRoot = this.shadowRoot;
        window.gameAssetBase = GAME_BASE_URL.href;        
        await this.loadGameScripts();
    }

    async loadGameScripts() {
        const scripts = [
            'models/drawable-object.class.js',
            'models/movable-object.class.js',
            'models/chicken.class.js',
            'models/little-chicken.class.js',
            'models/character.class.js',
            'models/clouds.class.js',
            'models/background-object.class.js',
            'models/statusbar-endboss.class.js',
            'models/statusbar.class.js',
            'models/statusbar-bottle.class.js',
            'models/statusbar-coin.class.js',
            'models/world.class.js',
            'models/keyboard.class.js',
            'models/level.class.js',
            'models/throwable-object.js',
            'models/salsa_bottle.class.js',
            'models/healthy-hearth.class.js',
            'models/coins.class.js',
            'models/endboss.class.js',
            'levels/level1.js',
            'js/game.js'
        ];

        for (const path of scripts) {
            await new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = new URL(path, GAME_BASE_URL).href;

                script.onload = resolve;
                script.onerror = () => reject(
                    new Error(`Script konnte nicht geladen werden: ${path}`)
                );

                document.head.appendChild(script);
            });
        }
    }
}

customElements.define('app-jump-run-el', JumpRunElement);