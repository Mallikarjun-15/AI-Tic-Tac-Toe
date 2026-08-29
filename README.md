# Tic-Tac-Toe AI Game

A clean, modern, and professional Tic-Tac-Toe web application built with pure HTML5, CSS3, and Vanilla JavaScript. Features a smart, unbeatable AI driven by the Minimax tree-search algorithm.

## Project Description

This project is a static front-end web application that allows players to play Tic-Tac-Toe either against another player locally (Player vs Player) or against a smart computer (Player vs AI) with three levels of difficulty. The interface is clean, professional, and fully responsive, making it suitable for desktop, tablet, and mobile screens. It uses the browser's local storage to persist score counts across sessions and incorporates web audio synthesis for interactive sound effects.

## Features

- **Player vs Player (PvP) Mode**: Play locally with a friend on the same screen.
- **Player vs AI (PvE) Mode**: Challenge a computer player.
- **Three AI Difficulties**:
  - **Easy**: Plays random valid moves.
  - **Medium**: Blocks immediate losses, takes immediate wins, and plays best/random moves mixed.
  - **Hard (Minimax)**: Unbeatable opponent utilizing the Minimax algorithm.
- **Persistent Scoreboard**: Saves X wins, O/AI wins, and draws in the browser's `localStorage`.
- **Minimalist Aesthetic**: Professional light theme, crisp typography (Inter), rounded cards, and smooth hover scales.
- **Web Audio Synthesis**: Synthesizes moves, victories, and draws programmatically, serving as an absolute fallback to local media resources.
- **SEO & Performance optimized**: Semantically structured HTML5, lightweight code, fast loading, and zero frameworks required.
- **Responsive Layout**: Adapts perfectly to mobile devices and wraps options cleanly.

## Technologies Used

- **HTML5**: Semantic tags, canvas, and buttons.
- **CSS3**: CSS Grid, Flexbox, custom variables, hover micro-interactions, and media queries.
- **JavaScript (Vanilla)**: Standard OOP pattern modules separating AI, Storage, UI, and controller logic.
- **Minimax Algorithm**: Tree search simulation with Alpha-Beta Pruning for the hard AI mode.
- **LocalStorage**: Handles scoreboard persistence.
- **Web Audio API**: Handles sound synthesis fallback.

## Game Modes

### Player vs Player
A turn-based mode where two human players pass the device. Play starts with X. The status indicator displays whose turn it is, and scores are tracked as X Wins and O Wins.

### Player vs AI
A single-player mode challenging the AI. The human selects their symbol (X or O). If the human chooses O, the AI represents X and takes the first move instantly. When the AI calculates its moves, a 500ms thinking delay is simulated and board cell inputs are locked to preserve flow.

## Difficulty Levels

- **Easy**: The AI checks available board slots and selects an empty position completely at random.
- **Medium**: The AI scans for immediate combinations where it can win or where it must block the opponent's winning line. If neither is available, it plays a random move 50% of the time, and the optimal Minimax move the other 50%.
- **Hard**: The AI is unbeatable. It utilizes a minimax game-tree search to map out all possible future outcomes and selects the path that guarantees a win or a draw.

## AI Algorithm

The **Minimax Algorithm** is a decision-making formula used in game theory and artificial intelligence to find the optimal move for a player. 
In Tic-Tac-Toe, the AI acts as the *maximizing player* (trying to achieve the highest score) and assumes the human is the *minimizing player* (trying to force the lowest score). 

For every board state:
1. It simulates placing a symbol in an available slot.
2. It recursively calls itself, swapping turns to check all branching outcomes until the game terminates (win, lose, draw).
3. Outcomes are scored: Win = `+10` (minus recursion depth to win faster), Loss = `-10` (plus recursion depth to delay loss), Draw = `0`.
4. It propagates the scores up the tree to choose the move that minimizes the maximum potential loss.
5. **Alpha-Beta Pruning** is implemented to halt searching paths that are guaranteed to be worse than previously evaluated branches, making the AI react instantly.

## Project Structure

```
tic-tac-toe-ai/
│
├── index.html          # Core HTML Page
│
├── css/
│   └── style.css       # Clean Layout Styling
│
├── js/
│   ├── game.js         # Core Game loop Controller & Audio Synth
│   ├── ai.js           # Decision algorithms (Minimax)
│   ├── ui.js           # DOM manipulation and grid renderers
│   └── storage.js      # LocalStorage scores manager
│
├── assets/
│   ├── images/
│   │   └── logo.png    # Placeholder for custom brand logo
│   │
│   └── sounds/
│       ├── move.mp3    # Custom sound for cell moves
│       ├── win.mp3     # Custom sound for wins
│       └── draw.mp3    # Custom sound for draws
│
└── README.md           # Documentation
```

## How to Run

1. Clone or download this repository locally.
2. Simply double-click `index.html` (or open it inside any modern web browser).
3. No build tools, Node.js, local servers, or compilers are required.

## Deployment

To deploy this project to **GitHub Pages**:
1. Create a public repository on GitHub.
2. Commit and push the project files to the `main` branch.
3. On GitHub, go to your repository **Settings** tab.
4. Click on the **Pages** sidebar option.
5. Under **Build and deployment**, select **Deploy from a branch**.
6. Set the branch to `main` (or the branch where the files reside) and folder to `/ (root)`.
7. Click **Save**.
8. Within a minute, your game will be live at: `https://<username>.github.io/<repository-name>/`

## Future Improvements

- **Online Multiplayer**: Integrate WebRTC or WebSockets (Socket.io) to support multiplayer matches across devices.
- **User Authentication**: Add support for accounts using Firebase or Auth0.
- **Global Leaderboards**: Display rankings of players with the highest win ratios.
- **Expanded Grid Layouts**: Expand to 4x4 or 5x5 Tic-Tac-Toe variants.
- **Game History**: Create a log of past moves and replay features.
- **Theme Customizer**: Include Dark Mode and modern theme selections.
