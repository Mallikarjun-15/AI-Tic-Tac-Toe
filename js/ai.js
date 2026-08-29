/**
 * Tic-Tac-Toe AI Game - AI Module
 * Implements AI difficulties: Easy, Medium, and Hard (Minimax).
 */

const GameAI = {
    // Winning combinations standard across Tic-Tac-Toe
    winningCombinations: [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
        [0, 4, 8], [2, 4, 6]             // Diagonals
    ],

    /**
     * Entry point to calculate AI move based on difficulty.
     * @param {string[]} board - The current board state (array of 9 elements).
     * @param {string} difficulty - 'easy', 'medium', or 'hard'.
     * @param {string} aiSymbol - The AI's player symbol ('X' or 'O').
     * @param {string} humanSymbol - The Human's player symbol ('X' or 'O').
     * @returns {number} The chosen board index (0-8).
     */
    makeAIMove(board, difficulty, aiSymbol, humanSymbol) {
        switch (difficulty.toLowerCase()) {
            case 'easy':
                return this.getEasyMove(board);
            case 'medium':
                return this.getMediumMove(board, aiSymbol, humanSymbol);
            case 'hard':
            default:
                return this.getBestMove(board, aiSymbol, humanSymbol);
        }
    },

    /**
     * Easy AI: Selects a random empty cell.
     * @param {string[]} board - The current board state.
     * @returns {number} The chosen board index.
     */
    getEasyMove(board) {
        const available = this.getAvailableMoves(board);
        if (available.length === 0) return -1;
        const randomIndex = Math.floor(Math.random() * available.length);
        return available[randomIndex];
    },

    /**
     * Medium AI: Sometimes random, sometimes intelligent block/win.
     * - First checks if there's an immediate winning move. If so, takes it.
     * - Next checks if there's an immediate blocking move to prevent opponent win. If so, takes it.
     * - Otherwise, 50% chance of making a random move, 50% chance of making the best Minimax move.
     * @param {string[]} board - The current board state.
     * @param {string} aiSymbol - The AI's symbol.
     * @param {string} humanSymbol - The human player's symbol.
     * @returns {number} The chosen board index.
     */
    getMediumMove(board, aiSymbol, humanSymbol) {
        const available = this.getAvailableMoves(board);
        if (available.length === 0) return -1;

        // 1. Check for immediate winning move
        for (const move of available) {
            const tempBoard = [...board];
            tempBoard[move] = aiSymbol;
            if (this.checkWinnerState(tempBoard, aiSymbol)) {
                return move;
            }
        }

        // 2. Check for immediate blocking move
        for (const move of available) {
            const tempBoard = [...board];
            tempBoard[move] = humanSymbol;
            if (this.checkWinnerState(tempBoard, humanSymbol)) {
                return move;
            }
        }

        // 3. Otherwise: 50% random move, 50% best move
        if (Math.random() < 0.5) {
            return this.getEasyMove(board);
        } else {
            return this.getBestMove(board, aiSymbol, humanSymbol);
        }
    },

    /**
     * Hard AI: Unbeatable Minimax move selector.
     * Starts minimax simulation for each available cell.
     * @param {string[]} board - The current board state.
     * @param {string} aiSymbol - The AI's symbol.
     * @param {string} humanSymbol - The human player's symbol.
     * @returns {number} The chosen board index.
     */
    getBestMove(board, aiSymbol, humanSymbol) {
        let bestScore = -Infinity;
        let bestMove = -1;
        const available = this.getAvailableMoves(board);

        // Standard opening optimization: if board is empty, picking the center is always optimal
        // and skips full minimax recursion on start.
        if (available.length === 9) {
            return 4; // Center square index
        }

        for (const move of available) {
            // Clone board and make a move
            board[move] = aiSymbol;
            
            // Run minimax with Alpha-Beta Pruning
            const score = this.minimax(board, 0, false, -Infinity, Infinity, aiSymbol, humanSymbol);
            
            // Undo move
            board[move] = '';

            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }

        return bestMove;
    },

    /**
     * Minimax algorithm with Alpha-Beta Pruning.
     * @param {string[]} board - Simulating board state.
     * @param {number} depth - Recursion depth.
     * @param {boolean} isMaximizing - True if maximizing AI, false if minimizing Human.
     * @param {number} alpha - Alpha bound for pruning.
     * @param {number} beta - Beta bound for pruning.
     * @param {string} aiSymbol - AI player symbol.
     * @param {string} humanSymbol - Human player symbol.
     * @returns {number} Best score for the state.
     */
    minimax(board, depth, isMaximizing, alpha, beta, aiSymbol, humanSymbol) {
        // Base case: check terminal states (win/loss/draw)
        const score = this.evaluateBoard(board, aiSymbol, humanSymbol);
        
        // If terminal state is reached, return its score adjusted by depth
        if (score === 10) return score - depth;     // AI win (prefer faster wins)
        if (score === -10) return score + depth;    // Human win (prefer longer game / delaying loss)
        
        const available = this.getAvailableMoves(board);
        if (available.length === 0) return 0;       // Tie

        if (isMaximizing) {
            let maxEval = -Infinity;
            for (const move of available) {
                board[move] = aiSymbol;
                const evaluation = this.minimax(board, depth + 1, false, alpha, beta, aiSymbol, humanSymbol);
                board[move] = '';
                maxEval = Math.max(maxEval, evaluation);
                alpha = Math.max(alpha, evaluation);
                if (beta <= alpha) {
                    break; // Beta cutoff
                }
            }
            return maxEval;
        } else {
            let minEval = Infinity;
            for (const move of available) {
                board[move] = humanSymbol;
                const evaluation = this.minimax(board, depth + 1, true, alpha, beta, aiSymbol, humanSymbol);
                board[move] = '';
                minEval = Math.min(minEval, evaluation);
                beta = Math.min(beta, evaluation);
                if (beta <= alpha) {
                    break; // Alpha cutoff
                }
            }
            return minEval;
        }
    },

    /**
     * Evaluates static board state.
     * @param {string[]} board - Current board.
     * @param {string} aiSymbol - AI player.
     * @param {string} humanSymbol - Human player.
     * @returns {number} Score (+10 for AI win, -10 for Human win, 0 otherwise)
     */
    evaluateBoard(board, aiSymbol, humanSymbol) {
        if (this.checkWinnerState(board, aiSymbol)) {
            return 10;
        }
        if (this.checkWinnerState(board, humanSymbol)) {
            return -10;
        }
        return 0;
    },

    /**
     * Returns list of indices of empty board cells.
     * @param {string[]} board - The board array.
     * @returns {number[]} Array of indexes.
     */
    getAvailableMoves(board) {
        const moves = [];
        for (let i = 0; i < board.length; i++) {
            if (board[i] === '') {
                moves.push(i);
            }
        }
        return moves;
    },

    /**
     * Checks if a specific player has won on the given board.
     * Helper for evaluation logic.
     * @param {string[]} board - The board.
     * @param {string} player - The symbol ('X' or 'O').
     * @returns {boolean} True if player won.
     */
    checkWinnerState(board, player) {
        return this.winningCombinations.some(combination => {
            return combination.every(index => board[index] === player);
        });
    }
};

// Export to window object for browser access
window.GameAI = GameAI;
