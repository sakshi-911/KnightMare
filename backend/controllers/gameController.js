import Game from '../models/Game.js';

const POINTS = { easy: 10, medium: 20, hard: 30 };
const OUTCOMES = {
  player_checkmate: "win",
  ai_timeout: "win",
  ai_checkmate: "loss",
  player_resign: "loss",
  player_timeout: "loss",
  draw: "draw",
};
const UCI_MOVE = /^[a-h][1-8][a-h][1-8][qrbn]?$/;
const MAX_SECONDS = 2 * 60 * 60;

// Saves a finished game and updates the player's score, streak and history.
// A win earns 10, 20 or 30 points by difficulty, a draw half of that, a loss nothing.
export const createGame = async (req, res) => {
  const { difficulty, playerColor, moves, result, duration } = req.body;
  const isValid =
    Object.hasOwn(POINTS, difficulty) &&
    Object.hasOwn(OUTCOMES, result) &&
    ["white", "black"].includes(playerColor) &&
    Array.isArray(moves) && moves.length > 0 && moves.length <= 1000 &&
    moves.every((move) => typeof move === "string" && UCI_MOVE.test(move)) &&
    Number.isFinite(duration) && duration >= 0;
  if (!isValid) {
    return res.status(400).json({ success: false, message: "This game could not be saved." });
  }

  try {
    const outcome = OUTCOMES[result];
    const points = outcome === "win" ? POINTS[difficulty] : outcome === "draw" ? POINTS[difficulty] / 2 : 0;
    const seconds = Math.min(Math.round(duration), MAX_SECONDS);
    const user = req.user;

    const game = await Game.create({
      player: user._id,
      playerColor,
      aiOpponent: { difficulty },
      moves,
      result,
      ratingChange: points,
      playerRating: user.score,
      startTime: new Date(Date.now() - seconds * 1000),
      duration: seconds,
    });
    user.recordGame({ game, outcome, points });
    await user.save();

    res.status(201).json({ success: true, game, points });
  } catch (error) {
    console.error("Error saving game:", error);
    res.status(500).json({ success: false, message: "Server error. Your game was not saved." });
  }
};

export const getAllGames = async (req, res) => {
  try {
    const games = await Game.find({ player: req.user._id }).sort({ endTime: -1 }).limit(50);
    res.json({ success: true, games });
  } catch (error) {
    console.error("Error fetching games:", error);
    res.status(500).json({ success: false, message: "Server error. Please try again later." });
  }
};
