const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("client"));

let strokes = [];
let undone = [];

io.on("connection", socket => {
  console.log("User connected", socket.id);
  io.emit("users", Array.from(io.sockets.sockets.keys()));

  socket.on("draw", stroke => {
    strokes.push(stroke);
    socket.broadcast.emit("draw", stroke);
  });

  socket.on("undo", () => {
    if (!strokes.length) return;
    undone.push(strokes.pop());
    io.emit("undo");
  });

  socket.on("redo", () => {
    if (!undone.length) return;
    strokes.push(undone.pop());
    io.emit("redo");
  });

  socket.on("disconnect", () => {
    io.emit("users", Array.from(io.sockets.sockets.keys()));
  });
});

server.listen(3000, () =>
  console.log("Server running on http://localhost:3000")
);
