const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const crypto = require("crypto");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;
const players = new Map();

app.use(express.static("public"));
app.get("/health", (_req, res) => res.json({ ok: true, players: players.size }));

const colors = [
  "#6C63FF", "#FF6B6B", "#00B894", "#F39C12",
  "#0984E3", "#E84393", "#16A085", "#8E44AD"
];

function makeName() {
  return "Игрок-" + crypto.randomInt(1000, 9999);
}

io.on("connection", (socket) => {
  const player = {
    id: socket.id,
    name: makeName(),
    color: colors[crypto.randomInt(colors.length)],
    x: 0.15 + Math.random() * 0.7,
    y: 0.15 + Math.random() * 0.7,
    lastMove: 0
  };

  players.set(socket.id, player);

  socket.emit("welcome", {
    id: player.id,
    players: [...players.values()].map(({ id, name, color, x, y }) =>
      ({ id, name, color, x, y }))
  });

  socket.broadcast.emit("player-joined", {
    id: player.id, name: player.name, color: player.color,
    x: player.x, y: player.y
  });

  socket.on("move", (position) => {
    const current = players.get(socket.id);
    if (!current || !position) return;

    const now = Date.now();
    if (now - current.lastMove < 25) return;
    current.lastMove = now;

    const x = Number(position.x);
    const y = Number(position.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;

    current.x = Math.max(0.04, Math.min(0.96, x));
    current.y = Math.max(0.08, Math.min(0.92, y));

    socket.broadcast.volatile.emit("player-moved", {
      id: current.id, x: current.x, y: current.y
    });
  });

  socket.on("disconnect", () => {
    players.delete(socket.id);
    io.emit("player-left", socket.id);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Multiplayer Cubes is running on port ${PORT}`);
});
