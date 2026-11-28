export class Input {
    constructor() {
        this.jumpQueued = false;
        this.duckHeld = false;

        this.onStart = null;
        this.onRestart = null;
        this.onPause = null;
        this.onMute = null;

        this._bindListeners();
    }

    _bindListeners() {
        window.addEventListener('keydown', (e) => {
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.code) || [' ', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
                e.preventDefault();
            }

            if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW' || e.key === ' ' || e.key === 'ArrowUp') {
                this.jumpQueued = true;
            }
            if (e.code === 'ArrowDown' || e.code === 'KeyS' || e.key === 'ArrowDown') {
                this.duckHeld = true;
            }
            if (e.code === 'KeyP' || e.key === 'p' || e.key === 'P') {
                if (this.onPause) this.onPause();
            }
            if (e.code === 'KeyM' || e.key === 'm' || e.key === 'M') {
                if (this.onMute) this.onMute();
            }
            if (e.code === 'Enter' || e.key === 'Enter') {
                if (this.onStart) this.onStart();
                if (this.onRestart) this.onRestart();
            }
        });

        window.addEventListener('keyup', (e) => {
            if (e.code === 'ArrowDown' || e.code === 'KeyS' || e.key === 'ArrowDown') {
                this.duckHeld = false;
            }
        });

        const canvas = document.getElementById('gameCanvas');
        if (canvas) {
            canvas.addEventListener('click', () => {
                this.jumpQueued = true;
            });
            canvas.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.jumpQueued = true;
            }, { passive: false });
        }

        const wireButton = (id, callbackName) => {
            const btn = document.getElementById(id);
            if (btn) {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (this[callbackName]) {
                        this[callbackName]();
                    }
                });
            }
        };

        wireButton('start-btn', 'onStart');
        wireButton('restart-btn', 'onRestart');
        wireButton('resume-btn', 'onPause');
        wireButton('pause-btn', 'onPause');
        wireButton('mute-btn', 'onMute');
    }

    consumeJump() {
        const q = this.jumpQueued;
        this.jumpQueued = false;
        return q;
    }
}
