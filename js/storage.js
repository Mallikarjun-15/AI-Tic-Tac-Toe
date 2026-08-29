/**
 * Tic-Tac-Toe AI Game - Storage Module
 * Manages game score persistence using localStorage.
 */

const STORAGE_KEY = 'tictactoe_scores';

const GameStorage = {
    /**
     * Saves the scores object to localStorage.
     * @param {Object} scores - The score statistics object.
     * @param {number} scores.xWins
     * @param {number} scores.oWins
     * @param {number} scores.draws
     */
    saveScores(scores) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
        } catch (error) {
            console.error('Error saving scores to localStorage:', error);
        }
    },

    /**
     * Loads the scores object from localStorage.
     * If no scores exist, returns a default score object.
     * @returns {Object} The score statistics object.
     */
    loadScores() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                if (
                    parsed &&
                    typeof parsed.xWins === 'number' &&
                    typeof parsed.oWins === 'number' &&
                    typeof parsed.draws === 'number'
                ) {
                    return parsed;
                }
            }
        } catch (error) {
            console.error('Error loading scores from localStorage:', error);
        }

        // Return default scores if none exist or parsing failed
        return {
            xWins: 0,
            oWins: 0,
            draws: 0
        };
    },

    /**
     * Resets stored scores in localStorage to zero and returns the default object.
     * @returns {Object} The reset score statistics object.
     */
    resetScores() {
        const defaultScores = {
            xWins: 0,
            oWins: 0,
            draws: 0
        };
        this.saveScores(defaultScores);
        return defaultScores;
    }
};

// Export to window object for browser access
window.GameStorage = GameStorage;
