import express from 'express';
import { createGame, getAllGames } from '../controllers/gameController.js';
import authenticateUser from '../middleware/authMiddleware.js';

const gameRouter = express.Router();
gameRouter.post('/', authenticateUser, createGame);
gameRouter.get('/', authenticateUser, getAllGames);
export default gameRouter;
