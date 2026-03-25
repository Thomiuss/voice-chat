const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let users = {};

io.on("connection", (socket) => {
    console.log("Usuario conectado:", socket.id);

    socket.on("join-call", (username) => {
        users[socket.id] = username;

        io.emit("update-users", users);
        socket.broadcast.emit("user-joined", socket.id);
    });

    socket.on("offer", (data) => {
        if (data.to) {
            io.to(data.to).emit("offer", {
                from: socket.id,
                offer: data.offer
            });
        }
    });

    socket.on("answer", (data) => {
        if (data.to) {
            io.to(data.to).emit("answer", {
                from: socket.id,
                answer: data.answer
            });
        }
    });

    socket.on("ice-candidate", (data) => {
        if (data.to) {
            io.to(data.to).emit("ice-candidate", {
                from: socket.id,
                candidate: data.candidate
            });
        }
    });

    socket.on("disconnect", () => {
        console.log("Usuario desconectado:", socket.id);

        delete users[socket.id];
        io.emit("update-users", users);
    });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
    console.log("Servidor en puerto " + PORT);
});