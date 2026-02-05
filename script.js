/**
 * Guess the Number Game
 * Modern JavaScript implementation using ES6+ features
 */

class GuessTheNumberGame {
    // Using private fields for encapsulation (modern JS)
    #targetNumber;
    #attemptsLeft;
    #attemptsUsed;
    #previousGuesses;
    #minRange;
    #maxRange;
    #maxAttempts;
    #isGameOver;

    constructor() {
        // DOM element references using const
        this.#minRange = 1;
        this.#maxRange = 100;
        this.#maxAttempts = 10;
        
        // Initialize game elements
        this.elements = {
            minRange: document.getElementById('min-range'),
            maxRange: document.getElementById('max-range'),
            attemptsLeft: document.getElementById('attempts-left'),
            attemptsUsed: document.getElementById('attempts-used'),
            previousGuesses: document.getElementById('previous-guesses'),
            guessInput: document.getElementById('guess-input'),
            guessBtn: document.getElementById('guess-btn'),
            restartBtn: document.getElementById('restart-btn'),
            difficultyBtn: document.getElementById('difficulty-btn'),
            message: document.getElementById('message')
        };

        // Initialize game state
        this.#initializeGame();
        
        // Setup event listeners
        this.#setupEventListeners();
    }

    /**
     * Initialize or reset the game state
     * @private
     */
    #initializeGame() {
        // Generate random number using modern Random API
        this.#targetNumber = this.#generateRandomNumber(this.#minRange, this.#maxRange);
        this.#attemptsLeft = this.#maxAttempts;
        this.#attemptsUsed = 0;
        this.#previousGuesses = [];
        this.#isGameOver = false;

        // Update UI
        this.#updateUI();
        this.#setMessage('🎮 New game started! Enter a number between 1 and 100', 'info');
        this.#clearInput();
        this.#enableControls();
        
        // Log for debugging (developer mode)
        console.log(`🎯 Target number (for testing): ${this.#targetNumber}`);
    }

    /**
     * Generate random number using modern Crypto API
     * @param {number} min - Minimum range
     * @param {number} max - Maximum range
     * @returns {number} Random number between min and max (inclusive)
     */
    #generateRandomNumber(min, max) {
        // Using modern Crypto.getRandomValues() for better randomness
        const array = new Uint32Array(1);
        crypto.getRandomValues(array);
        
        // Scale to range and return integer
        return Math.floor((array[0] / (0xFFFFFFFF + 1)) * (max - min + 1)) + min;
    }

    /**
     * Setup all event listeners using modern syntax
     * @private
     */
    #setupEventListeners() {
        // Using arrow function for event handler
        this.elements.guessBtn.addEventListener('click', () => this.#handleGuess());
        
        // Allow pressing Enter to submit
        this.elements.guessInput.addEventListener('keypress', (event) => {
            if (event.key === 'Enter') {
                this.#handleGuess();
            }
        });

        // Restart button
        this.elements.restartBtn.addEventListener('click', () => this.#initializeGame());

        // Difficulty toggle
        this.elements.difficultyBtn.addEventListener('click', () => this.#toggleDifficulty());
    }

    /**
     * Handle the player's guess
     * @private
     */
    #handleGuess() {
        // Guard clause - prevent action if game is over
        if (this.#isGameOver) {
            this.#setMessage('Game is over! Click "New Game" to play again', 'warning');
            return;
        }

        // Get and validate input
        const guess = this.#validateInput();
        
        if (guess === null) {
            return; // Validation failed, error message already shown
        }

        // Update game state
        this.#attemptsUsed++;
        this.#attemptsLeft--;
        this.#previousGuesses.push(guess);

        // Check the guess and provide feedback
        const result = this.#checkGuess(guess);
        this.#updateUI();

        if (result === 'win') {
            this.#handleWin();
        } else if (this.#attemptsLeft === 0) {
            this.#handleLoss();
        } else {
            this.#provideHint(guess);
        }
    }

    /**
     * Validate user input
     * @private
     * @returns {number|null} Valid guess or null if invalid
     */
    #validateInput() {
        const inputValue = this.elements.guessInput.value.trim();
        
        // Check if input is empty
        if (!inputValue) {
            this.#setMessage('⚠️ Please enter a number!', 'error');
            this.#shakeInput();
            return null;
        }

        // Parse and validate number
        const guess = parseInt(inputValue, 10);

        // Check if it's a valid number
        if (isNaN(guess)) {
            this.#setMessage('⚠️ Please enter a valid number!', 'error');
            this.#shakeInput();
            return null;
        }

        // Check range
        if (guess < this.#minRange || guess > this.#maxRange) {
            this.#setMessage(`⚠️ Please enter a number between ${this.#minRange} and ${this.#maxRange}!`, 'error');
            this.#shakeInput();
            return null;
        }

        // Check if guess was already made
        if (this.#previousGuesses.includes(guess)) {
            this.#setMessage(`⚠️ You already guessed ${guess}! Try a different number.`, 'warning');
            this.#shakeInput();
            return null;
        }

        return guess;
    }

    /**
     * Check the guess against target
     * @private
     * @param {number} guess - Player's guess
     * @returns {string} Result: 'win', 'higher', or 'lower'
     */
    #checkGuess(guess) {
        if (guess === this.#targetNumber) {
            return 'win';
        } else if (guess < this.#targetNumber) {
            return 'higher';
        } else {
            return 'lower';
        }
    }

    /**
     * Provide hint based on the guess
     * @private
     * @param {number} guess - Player's guess
     */
    #provideHint(guess) {
        const direction = guess < this.#targetNumber ? '⬆️ Higher' : '⬇️ Lower';
        const attemptsText = this.#attemptsLeft === 1 ? '1 attempt' : `${this.#attemptsLeft} attempts`;
        
        this.#setMessage(
            `📝 ${direction}! You have ${attemptsText} remaining`,
            'warning'
        );
        this.#clearInput();
    }

    /**
     * Handle winning condition
     * @private
     */
    #handleWin() {
        this.#isGameOver = true;
        this.#disableControls();
        
        // Calculate score based on attempts used
        const score = this.#calculateScore();
        
        this.#setMessage(
            `🎉 Congratulations! You won in ${this.#attemptsUsed} attempt${this.#attemptsUsed > 1 ? 's' : ''}! Score: ${score}`,
            'success'
        );
    }

    /**
     * Handle losing condition
     * @private
     */
    #handleLoss() {
        this.#isGameOver = true;
        this.#disableControls();
        
        this.#setMessage(
            `❌ Game Over! The number was ${this.#targetNumber}. Better luck next time!`,
            'error'
        );
    }

    /**
     * Calculate score based on attempts used
     * @private
     * @returns {number} Score points
     */
    #calculateScore() {
        // Using template literal and spread operator
        const baseScore = 100;
        const bonusPerAttempt = 10;
        const attemptsBonus = (this.#maxAttempts - this.#attemptsUsed) * bonusPerAttempt;
        
        return Math.max(baseScore + attemptsBonus, 10); // Minimum score of 10
    }

    /**
     * Toggle between easy and hard difficulty
     * @private
     */
    #toggleDifficulty() {
        const btn = this.elements.difficultyBtn;
        
        if (this.#maxAttempts === 10) {
            // Switch to easy mode (more attempts)
            this.#maxAttempts = 15;
            btn.textContent = 'Hard Mode';
            btn.style.background = '#e74c3c';
        } else {
            // Switch to hard mode (fewer attempts)
            this.#maxAttempts = 10;
            btn.textContent = 'Easy Mode';
            btn.style.background = '#f39c12';
        }
        
        this.#initializeGame();
    }

    /**
     * Update all UI elements
     * @private
     */
    #updateUI() {
        // Update range display
        this.elements.minRange.textContent = this.#minRange;
        this.elements.maxRange.textContent = this.#maxRange;
        
        // Update attempts display
        this.elements.attemptsLeft.textContent = this.#attemptsLeft;
        this.elements.attemptsUsed.textContent = this.#attemptsUsed;
        
        // Update previous guesses display
        if (this.#previousGuesses.length > 0) {
            // Using modern spread operator and reverse to show newest first
            this.elements.previousGuesses.textContent = [...this.#previousGuesses].reverse().join(', ');
        } else {
            this.elements.previousGuesses.textContent = '-';
        }
    }

    /**
     * Set message with appropriate styling
     * @private
     * @param {string} text - Message text
     * @param {string} type - Message type (success, error, warning, info)
     */
    #setMessage(text, type = 'info') {
        this.elements.message.textContent = text;
        
        // Remove all type classes and add the new one
        this.elements.message.className = 'message';
        this.elements.message.classList.add(type);
    }

    /**
     * Clear the input field
     * @private
     */
    #clearInput() {
        this.elements.guessInput.value = '';
        this.elements.guessInput.focus();
    }

    /**
     * Shake the input field for error feedback
     * @private
     */
    #shakeInput() {
        this.elements.guessInput.classList.add('error');
        
        // Remove error class after animation completes
        setTimeout(() => {
            this.elements.guessInput.classList.remove('error');
        }, 500);
    }

    /**
     * Disable game controls when game is over
     * @private
     */
    #disableControls() {
        this.elements.guessBtn.disabled = true;
        this.elements.guessInput.disabled = true;
    }

    /**
     * Enable game controls for new game
     * @private
     */
    #enableControls() {
        this.elements.guessBtn.disabled = false;
        this.elements.guessInput.disabled = false;
    }
}

// Initialize the game when DOM is ready
// Using modern DOMContentLoaded event
document.addEventListener('DOMContentLoaded', () => {
    // Create game instance
    const game = new GuessTheNumberGame();
    
    // Make game accessible in console for debugging
    window.game = game;
    
    console.log('🎮 Guess the Number Game initialized!');
    console.log('💡 Tip: Access the game instance via window.game');
});