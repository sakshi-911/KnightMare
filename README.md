
# ♞ Knightmare Chess

Play chess against Stockfish in a moonlit, haunted world, review your games move by move and climb the leaderboard.

## ✨ Features

- Full chess rules: castling, en passant, promotion, checkmate, stalemate and every kind of draw
- Three strengths, 5, 10 or 15 minute clocks, and either colour
- Drag, tap or keyboard moves
- Game analysis with blunders, an evaluation graph and the better move
- Accounts with email or Google, saved games, streaks and a leaderboard

## 🛠️ Tech Stack

| Layer       | Technology                                     |
|-------------|------------------------------------------------|
| Frontend    | React, Vite, Tailwind CSS, Framer Motion       |
| Backend     | Node.js, Express                               |
| Rules       | Custom JavaScript (`frontend/src/chess-logic`) |
| Opponent    | Stockfish in a Web Worker                      |
| Database    | MongoDB                                        |
| Services    | Google sign-in, Cloudinary, Gmail              |

## 🚀 Run it locally

You need Node.js 20 or newer and MongoDB running.

1. In `backend` and in `frontend`, copy `.env.example` to `.env` and fill it in.
2. In `backend`, run `npm install`, then `npm start`.
3. In `frontend`, run `npm install`, then `npm run dev`, and open http://localhost:5173.

For Google sign-in, add `http://localhost:5173` to the client's Authorised JavaScript origins in Google Cloud Console.
Without the Cloudinary and Gmail values everything works except picture uploads and emails.

## 📸 Screenshots
Home Page
![Screenshot 2025-04-08 095017](https://github.com/user-attachments/assets/53c00d4e-5d54-421f-a514-69087647d818)
User Login/Signup
![Screenshot 2025-04-08 095035](https://github.com/user-attachments/assets/991cf0a4-9cdf-4b18-996c-72b0d234c62d)

![Screenshot 2025-04-08 095233](https://github.com/user-attachments/assets/3774d070-fe28-48d3-900b-ba2d6871b334)

![Screenshot 2025-04-08 095305](https://github.com/user-attachments/assets/5b11d648-1d4d-4b9b-85ac-f29c4f01a81f)
![Screenshot 2025-04-08 095316](https://github.com/user-attachments/assets/bd7a2617-be39-4324-a7cb-f5248ce35a49)
![Screenshot 2025-04-08 095336](https://github.com/user-attachments/assets/612c215c-902f-443b-87aa-34905a475457)
![Screenshot 2025-04-08 095518](https://github.com/user-attachments/assets/b6366836-eea7-4aa0-b3cc-c72fee6f68ec)
![Screenshot 2025-04-08 095532](https://github.com/user-attachments/assets/d241384a-d756-4adf-968e-680d00a5c7b1)
![Screenshot 2025-04-08 095547](https://github.com/user-attachments/assets/eac7c0d5-4dea-4cfa-95c4-f83a6fb598fb)
![Screenshot 2025-04-08 095700](https://github.com/user-attachments/assets/2bc91709-3357-4c5a-bec3-083466b4089d)
![Screenshot 2025-04-08 095719](https://github.com/user-attachments/assets/d11cd7a9-ff58-4e3e-a1d6-8b57a53fa215)
![Screenshot 2025-04-08 095728](https://github.com/user-attachments/assets/43a5b852-15af-47fd-ad60-8269ec74a517)

## ✨ Future Enhancements

- 💬 multiplayer mode
- 🧱 Custom board themes and skins
- 🧑‍🎨 Avatar customization
- Custom rules

> 💡 _"In Knightmare Chess, the battlefield is yours to bend."_  
