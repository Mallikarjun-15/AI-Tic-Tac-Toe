/**
 * Tic-Tac-Toe AI Game - Game Controller Module
 * Handles game state transitions, move flows, events, and audio logic.
 */

// Sound system using Web Audio API synthesis with relative file fallback.
const SoundSystem = {
    isMuted: false,
    audioCtx: null,

    init() {
        // Load settings from localStorage
        const storedMuted = localStorage.getItem('tictactoe_muted');
        this.isMuted = storedMuted === 'true';
    },

    toggleMute() {
        this.isMuted = !this.isMuted;
        localStorage.setItem('tictactoe_muted', this.isMuted);
        return this.isMuted;
    },

    initContext() {
        if (!this.audioCtx) {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }
    },

    /**
     * Play sound effect. Will try using local sound assets first,
     * with an immediate fallback to synthesizing via the Web Audio API.
     * @param {string} type - 'move', 'win', or 'draw'
     */
    play(type) {
        if (this.isMuted) return;

        // Try playing native file first
        const audioFile = `assets/sounds/${type}.mp3`;
        const audio = new Audio(audioFile);
        
        audio.play().catch(() => {
            // Audio elements might fail to load (404, security policy, no file).
            // Instantly fallback to synthesis.
            try {
                this.initContext();
                this.synthesizeSound(type);
            } catch (err) {
                console.warn('Audio synthesis failed:', err);
            }
        });
    },

    /**
     * Synthesizes retro-modern arcade sounds using oscillator nodes.
     * @param {string} type - 'move', 'win', or 'draw'
     */
    synthesizeSound(type) {
        if (!this.audioCtx) return;

        const osc = this.audioCtx.createOscillator();
        const gainNode = this.audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(this.audioCtx.destination);

        const now = this.audioCtx.currentTime;

        if (type === 'move') {
            // High short click
            osc.type = 'sine';
            osc.frequency.setValueAtTime(600, now);
            osc.frequency.exponentialRampToValueAtTime(150, now + 0.1);
            
            gainNode.gain.setValueAtTime(0.15, now);
            gainNode.gain.linearRampToValueAtTime(0.001, now + 0.1);
            
            osc.start(now);
            osc.stop(now + 0.1);
        } else if (type === 'win') {
            // Harmonic rising chord
            osc.type = 'triangle';
            
            const chord = [261.63, 329.63, 392.00, 523.25]; // C4 -> E4 -> G4 -> C5
            const noteDuration = 0.12;

            chord.forEach((freq, idx) => {
                osc.frequency.setValueAtTime(freq, now + idx * noteDuration);
            });

            gainNode.gain.setValueAtTime(0.2, now);
            gainNode.gain.setValueAtTime(0.2, now + noteDuration * 3);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + noteDuration * 4);

            osc.start(now);
            osc.stop(now + noteDuration * 4);
        } else if (type === 'draw') {
            // Low chord descending
            osc.type = 'sawtooth';
            
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.setValueAtTime(146.83, now + 0.15);

            gainNode.gain.setValueAtTime(0.1, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

            osc.start(now);
            osc.stop(now + 0.35);
        }
    }
};

const GameController = {
    // Core state
    board: Array(9).fill(''),
    currentPlayer: 'X',
    gameActive: false,
    scores: {
        xWins: 0,
        oWins: 0,
        draws: 0
    },

    // Configurations
    gameMode: 'pvp', // 'pvp' or 'pve'
    difficulty: 'hard', // 'easy', 'medium', 'hard'
    humanSymbol: 'X',
    aiSymbol: 'O',

    /**
     * Initializes the controller, sets up DOM events.
     */
    init() {
        GameUI.init();
        SoundSystem.init();
        
        // Load initial scores
        this.scores = GameStorage.loadScores();
        GameUI.updateScoreboard(this.scores, this.gameMode);
        GameUI.updateSoundUI(SoundSystem.isMuted);

        // Bind Setup Controls
        GameUI.elements.modePvP.addEventListener('click', () => this.setMode('pvp'));
        GameUI.elements.modePvE.addEventListener('click', () => this.setMode('pve'));
        
        GameUI.elements.diffEasy.addEventListener('click', () => this.setDifficulty('easy'));
        GameUI.elements.diffMedium.addEventListener('click', () => this.setDifficulty('medium'));
        GameUI.elements.diffHard.addEventListener('click', () => this.setDifficulty('hard'));
        
        GameUI.elements.symbolX.addEventListener('click', () => this.setHumanSymbol('X'));
        GameUI.elements.symbolO.addEventListener('click', () => this.setHumanSymbol('O'));

        GameUI.elements.startBtn.addEventListener('click', () => this.startGame());
        
        // Bind Board Interaction
        GameUI.elements.cells.forEach((cell, index) => {
            cell.addEventListener('click', () => this.handleCellClick(index));
        });

        // Bind Controls
        GameUI.elements.newGameBtn.addEventListener('click', () => this.resetBoard());
        GameUI.elements.resetScoresBtn.addEventListener('click', () => this.resetGameStats());
        GameUI.elements.soundToggleBtn.addEventListener('click', () => this.toggleSound());

        // Support returning to configuration
        const backToSetupBtn = document.getElementById('back-to-setup-btn');
        if (backToSetupBtn) {
            backToSetupBtn.addEventListener('click', () => this.backToSetup());
        }

        // Initialize selection states visually
        this.updateSelectionClasses();
    },

    setMode(mode) {
        this.gameMode = mode;
        this.updateSelectionClasses();
        GameUI.toggleDifficultySelector(mode === 'pve');
        GameUI.updateScoreboard(this.scores, this.gameMode);
    },

    setDifficulty(diff) {
        this.difficulty = diff;
        this.updateSelectionClasses();
    },

    setHumanSymbol(symbol) {
        this.humanSymbol = symbol;
        this.aiSymbol = symbol === 'X' ? 'O' : 'X';
        this.updateSelectionClasses();
    },

    updateSelectionClasses() {
        // Toggle Game Mode active styles
        GameUI.elements.modePvP.classList.toggle('active', this.gameMode === 'pvp');
        GameUI.elements.modePvE.classList.toggle('active', this.gameMode === 'pve');

        // Toggle Difficulty active styles
        GameUI.elements.diffEasy.classList.toggle('active', this.difficulty === 'easy');
        GameUI.elements.diffMedium.classList.toggle('active', this.difficulty === 'medium');
        GameUI.elements.diffHard.classList.toggle('active', this.difficulty === 'hard');

        // Toggle Symbol active styles
        GameUI.elements.symbolX.classList.toggle('active', this.humanSymbol === 'X');
        GameUI.elements.symbolO.classList.toggle('active', this.humanSymbol === 'O');
    },

    toggleSound() {
        const isMuted = SoundSystem.toggleMute();
        GameUI.updateSoundUI(isMuted);
    },

    startGame() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X'; // 'X' always makes first move in standard rules
        this.gameActive = true;

        GameUI.clearHighlights();
        GameUI.renderBoard(this.board);
        GameUI.updateScoreboard(this.scores, this.gameMode);
        GameUI.setView(true);
        GameUI.enableBoard();

        if (this.gameMode === 'pve' && this.aiSymbol === 'X') {
            // Human selected 'O', so AI ('X') goes first.
            this.triggerAIMove();
        } else {
            this.updateTurnStatus();
        }
    },

    handleCellClick(index) {
        // Validate move legality
        if (!this.gameActive || this.board[index] !== '') return;

        // Block moves if it's the AI's turn in PvE mode
        if (this.gameMode === 'pve' && this.currentPlayer === this.aiSymbol) return;

        this.makeMove(index);
    },

    makeMove(index) {
        this.board[index] = this.currentPlayer;
        GameUI.renderBoard(this.board);
        SoundSystem.play('move');

        const winCombination = this.checkWinner();
        if (winCombination) {
            this.endGame(this.currentPlayer, winCombination);
            return;
        }

        if (this.checkDraw()) {
            this.endGame('draw');
            return;
        }

        this.switchPlayer();

        if (this.gameActive && this.gameMode === 'pve' && this.currentPlayer === this.aiSymbol) {
            this.triggerAIMove();
        }
    },

    switchPlayer() {
        this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
        this.updateTurnStatus();
    },

    updateTurnStatus() {
        if (this.gameMode === 'pvp') {
            GameUI.updateStatus(`Player ${this.currentPlayer}'s Turn`);
        } else {
            if (this.currentPlayer === this.humanSymbol) {
                GameUI.updateStatus('Your Turn');
            } else {
                GameUI.updateStatus('AI is Thinking...', true);
            }
        }
    },

    triggerAIMove() {
        GameUI.updateStatus('AI is Thinking...', true);
        GameUI.disableBoard();

        // 500ms delay to make it feel human/thinking
        setTimeout(() => {
            if (!this.gameActive) return;

            const moveIndex = GameAI.makeAIMove(
                this.board, 
                this.difficulty, 
                this.aiSymbol, 
                this.humanSymbol
            );

            GameUI.enableBoard();
            if (moveIndex !== -1) {
                this.makeMove(moveIndex);
            }
        }, 500);
    },

    /**
     * Checks if there's a winner.
     * @returns {number[]|null} The winning indices or null.
     */
    checkWinner() {
        const combinations = GameAI.winningCombinations;
        for (const combination of combinations) {
            const [a, b, c] = combination;
            if (
                this.board[a] !== '' &&
                this.board[a] === this.board[b] &&
                this.board[a] === this.board[c]
            ) {
                return combination;
            }
        }
        return null;
    },

    /**
     * Checks if board has a draw state.
     * @returns {boolean} True if draw.
     */
    checkDraw() {
        return this.board.every(cell => cell !== '');
    },

    endGame(result, winningCombination = null) {
        this.gameActive = false;

        if (result === 'draw') {
            this.scores.draws++;
            GameUI.updateStatus("It's a Draw!");
            SoundSystem.play('draw');
        } else {
            // Highlight matching winning index sequence
            if (winningCombination) {
                GameUI.highlightWinningCells(winningCombination);
            }

            if (this.gameMode === 'pvp') {
                GameUI.updateStatus(`Player ${result} Wins!`);
            } else {
                if (result === this.humanSymbol) {
                    GameUI.updateStatus('You Win!');
                } else {
                    GameUI.updateStatus('AI Wins!');
                }
            }
            SoundSystem.play('win');

            // Record wins
            if (result === 'X') {
                this.scores.xWins++;
            } else {
                this.scores.oWins++;
            }
        }

        GameStorage.saveScores(this.scores);
        GameUI.updateScoreboard(this.scores, this.gameMode);
    },

    resetBoard() {
        // Clear grid and maintain scoreboard records
        this.startGame();
    },

    resetGameStats() {
        // Clear game state records
        this.scores = GameStorage.resetScores();
        GameUI.updateScoreboard(this.scores, this.gameMode);
    },

    backToSetup() {
        this.gameActive = false;
        GameUI.setView(false);
    }
};

// Start the game framework on window content loaded
window.addEventListener('DOMContentLoaded', () => {
    GameController.init();
});
