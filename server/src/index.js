const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" },
});

app.set("io", io);

// ROTAS
app.use("/auth", require("./routes/auth"));
app.use("/criancas", require("./routes/crianca"));
app.use("/chamada", require("./routes/chamada"));
app.use("/professores", require("./routes/professores"));
app.use("/permissoes", require("./routes/permissoes"));
app.use("/configuracoes", require("./routes/configuracoes"));

io.on("connection", () => {
  console.log("Cliente conectado");
});

server.listen(3000, "0.0.0.0", () => {
  console.log("Servidor rodando");
});
