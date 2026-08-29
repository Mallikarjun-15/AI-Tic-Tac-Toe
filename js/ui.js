/**
 * Tic-Tac-Toe AI Game - UI Module
 * Handles all DOM manipulations, rendering, transitions, and state displays.
 */

const GameUI = {
    // Cache DOM element selectors
    elements: {
        board: null,
        cells: [],
        statusText: null,
        scoreX: null,
        scoreO: null,
        scoreDraws: null,
        scoreOLabel: null,
        // Config inputs
        modePvP: null,
        modePvE: null,
        difficultyContainer: null,
        diffEasy: null,
        diffMedium: null,
        diffHard: null,
        symbolX: null,
        symbolO: null,
        startBtn: null,
        // Game controls
        newGameBtn: null,
        resetScoresBtn: null,
        // Setup card panel
        setupCard: null,
        gameArea: null,
        // Sound toggle
        soundToggleBtn: null,
        soundIcon: null
    },

    /**
     * Initializes UI elements cache.
     */
    init() {
        this.elements.board = document.getElementById('game-board');
        this.elements.cells = Array.from(document.querySelectorAll('.cell'));
        this.elements.statusText = document.getElementById('status-text');
        
        this.elements.scoreX = document.getElementById('score-x');
        this.elements.scoreO = document.getElementById('score-o');
        this.elements.scoreDraws = document.getElementById('score-draws');
        this.elements.scoreOLabel = document.getElementById('score-o-label');

        this.elements.modePvP = document.getElementById('mode-pvp');
        this.elements.modePvE = document.getElementById('mode-pve');
        this.elements.difficultyContainer = document.getElementById('difficulty-container');
        
        this.elements.diffEasy = document.getElementById('diff-easy');
        this.elements.diffMedium = document.getElementById('diff-medium');
        this.elements.diffHard = document.getElementById('diff-hard');

        this.elements.symbolX = document.getElementById('symbol-x');
        this.elements.symbolO = document.getElementById('symbol-o');
        
        this.elements.startBtn = document.getElementById('start-btn');
        this.elements.newGameBtn = document.getElementById('new-game-btn');
        this.elements.resetScoresBtn = document.getElementById('reset-scores-btn');
        
        this.elements.setupCard = document.getElementById('setup-card');
        this.elements.gameArea = document.getElementById('game-area');

        this.elements.soundToggleBtn = document.getElementById('sound-toggle-btn');
        this.elements.soundIcon = document.getElementById('sound-icon');
    },

    /**
     * Renders current board state to HTML grid.
     * @param {string[]} board - Array representation of board (length 9).
     */
    renderBoard(board) {
        board.forEach((symbol, index) => {
            const cell = this.elements.cells[index];
            
            // Avoid unnecessary DOM writes, only write if symbol changed
            if (cell.textContent !== symbol) {
                cell.textContent = symbol;
                
                // Clear any previous symbol styling classes
                cell.classList.remove('x-symbol', 'o-symbol');
                
                if (symbol === 'X') {
                    cell.classList.add('x-symbol');
                } else if (symbol === 'O') {
                    cell.classList.add('o-symbol');
                }
            }
        });
    },

    /**
     * Updates the status message below the game board.
     * @param {string} text - Message to display.
     * @param {boolean} [isAiThinking=false] - If true, adds a loading pulse state.
     */
    updateStatus(text, isAiThinking = false) {
        if (this.elements.statusText) {
            this.elements.statusText.textContent = text;
            if (isAiThinking) {
                this.elements.statusText.classList.add('thinking-pulse');
            } else {
                this.elements.statusText.classList.remove('thinking-pulse');
            }
        }
    },

    /**
     * Updates the scoreboard UI values.
     * @param {Object} scores - Current score values.
     * @param {string} gameMode - Mode ('pvp' or 'pve').
     */
    updateScoreboard(scores, gameMode) {
        if (this.elements.scoreX) this.elements.scoreX.textContent = scores.xWins;
        if (this.elements.scoreO) this.elements.scoreO.textContent = scores.oWins;
        if (this.elements.scoreDraws) this.elements.scoreDraws.textContent = scores.draws;
        
        // Update label text based on game mode
        if (this.elements.scoreOLabel) {
            if (gameMode === 'pve') {
                this.elements.scoreOLabel.textContent = 'AI Wins';
            } else {
                this.elements.scoreOLabel.textContent = 'O Wins';
            }
        }
    },

    /**
     * Highlights the winning grid cells with a subtle animation and color.
     * @param {number[]} winningIndices - The indices (0-8) that formed the win.
     */
    highlightWinningCells(winningIndices) {
        winningIndices.forEach(index => {
            const cell = this.elements.cells[index];
            if (cell) {
                cell.classList.add('winning-cell');
            }
        });
    },

    /**
     * Clears all highlights from the cells.
     */
    clearHighlights() {
        this.elements.cells.forEach(cell => {
            cell.classList.remove('winning-cell');
        });
    },

    /**
     * Disables interactive mouse clicks on the board (e.g., during AI moves).
     */
    disableBoard() {
        if (this.elements.board) {
            this.elements.board.classList.add('disabled');
        }
    },

    /**
     * Enables clicks on the board.
     */
    enableBoard() {
        if (this.elements.board) {
            this.elements.board.classList.remove('disabled');
        }
    },

    /**
     * Shows/hides difficulty options.
     * @param {boolean} show - True to display.
     */
    toggleDifficultySelector(show) {
        if (this.elements.difficultyContainer) {
            if (show) {
                this.elements.difficultyContainer.classList.remove('hidden');
                // Force a minor animation trigger
                this.elements.difficultyContainer.style.opacity = '1';
                this.elements.difficultyContainer.style.transform = 'translateY(0)';
            } else {
                this.elements.difficultyContainer.classList.add('hidden');
            }
        }
    },

    /**
     * Displays sound toggle UI state.
     * @param {boolean} isMuted - If sound is muted.
     */
    updateSoundUI(isMuted) {
        if (this.elements.soundIcon) {
            if (isMuted) {
                this.elements.soundIcon.textContent = '🔇';
                this.elements.soundToggleBtn.setAttribute('title', 'Unmute Sound');
                this.elements.soundToggleBtn.classList.add('muted');
            } else {
                this.elements.soundIcon.textContent = '🔊';
                this.elements.soundToggleBtn.setAttribute('title', 'Mute Sound');
                this.elements.soundToggleBtn.classList.remove('muted');
            }
        }
    },

    /**
     * Switch view between the setup card and the main board container.
     * @param {boolean} gameStarted - True if showing the board.
     */
    setView(gameStarted) {
        if (gameStarted) {
            this.elements.setupCard.classList.add('hidden');
            this.elements.gameArea.classList.remove('hidden');
        } else {
            this.elements.setupCard.classList.remove('hidden');
            this.elements.gameArea.classList.add('hidden');
        }
    }
};

// Export to window object for browser access
window.GameUI = GameUI;
