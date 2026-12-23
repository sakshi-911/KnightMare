import mongoose from "mongoose";
import { v4 as uuidv4 } from 'uuid';

const gameSchema = new mongoose.Schema({
  gameId: { type: String, unique: true, default: uuidv4 },
  player: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  playerColor: { type: String, enum: ["white", "black"], required: true },
  aiOpponent: {
    difficulty: { type: String, enum: ["easy", "medium", "hard"], required: true }
  },
  // Moves in UCI form, for example "e2e4" or "e7e8q"
  moves: [{ type: String, required: true }],
  // player_checkmate: the player won by checkmate. player_timeout: the player ran out of time.
  result: {
    type: String,
    enum: ["player_checkmate", "ai_checkmate", "player_resign", "player_timeout", "ai_timeout", "draw"],
    required: true
  },
  ratingChange: { type: Number, default: 0 },
  playerRating: { type: Number, required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, default: Date.now },
  duration: { type: Number, default: 0 } // seconds
});

const Game = mongoose.model("Game", gameSchema);
export default Game;
