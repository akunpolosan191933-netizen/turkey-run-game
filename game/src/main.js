import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { Game } from './game.js';

window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const input = new Input();
    const soundBank = new SoundBank();
    const game = new Game(canvas, input, soundBank);

    window.__game = game;

    // Support ?shot=title|play|kitchen|caught|escaped in the URL for deterministic screenshots
    const params = new URLSearchParams(window.location.search);
    const shot = params.get('shot');
    if (shot) {
        game.setShotState(shot);
    }
});
