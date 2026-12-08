import { io } from "socket.io-client";

const URL = "http://localhost:3000";
const simon = io(URL);
const lukas = io(URL);
let roomCode = null;
let started = false;

simon.on("connect", () => simon.emit("createRoom"));

simon.on("roomCreated", (d) => {
  roomCode = d.roomCode;
  console.log("Rum skapat:", roomCode);
  simon.emit("joinRoom", { roomCode, nickname: "Simon" });
  lukas.emit("joinRoom", { roomCode, nickname: "Lukas" });
});

simon.on("roomUpdate", (room) => {
  console.log("Spelare i rummet:", Object.values(room.players).map(p => p.nickname));
  if (!started && Object.keys(room.players).length === 2) {
    started = true;
    simon.emit("startRound", roomCode);
  }
});

for (const client of [simon, lukas]) {
  client.on("roundStarted", (round) => {
    if (client === simon) console.log("Runda startad:", round);
    const x = Math.round(Math.random() * 100);
    const y = Math.round(Math.random() * 100);
    client.emit("submitGuess", { roomCode, x, y });
  });
  client.on("roomError", (e) => console.log("Fel:", e));
}

simon.on("roundRevealed", (result) => {
  console.log("Facit:", result.truth, "program:", result.programId);
  for (const id in result.guesses) {
    const g = result.guesses[id];
    console.log(`${result.players[id].nickname}: (${g.x}, ${g.y}) avstånd ${g.distance} → ${g.points} poäng`);
  }
  simon.disconnect();
  lukas.disconnect();
});