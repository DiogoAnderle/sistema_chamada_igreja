import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://192.168.0.124:3000");

export default function App() {
  const [chamada, setChamada] = useState(null);

  useEffect(() => {
    socket.on("nova_chamada", (data) => {
      console.log("🔥 CHAMADA RECEBIDA:", data);

      // ✅ ESSENCIAL
      setChamada(data);

      if (window.electronAPI) {
        window.electronAPI.abrirTela();
      }

      const audio = new Audio("/alert.mp3");
      audio.play();

      setTimeout(() => {
        setChamada(null);

        if (window.electronAPI?.fecharTela) {
          window.electronAPI.fecharTela();
        }
      }, 10000);
    });
  }, []);

  // 💤 tela de espera
  if (!chamada) {
    return (
      <div
        style={{
          background: "#000",
          color: "#fff",
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "40px",
        }}
      >
        Aguardando chamadas...
      </div>
    );
  }

  // 🚨 tela de alerta
  return (
    <div
      style={{
        background: "#b91c1c",
        color: "#fff",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <h1 style={{ fontSize: "100px" }}>ATENÇÃO</h1>

      <h2 style={{ fontSize: "60px", marginTop: "20px" }}>Responsável por</h2>

      <h3 style={{ fontSize: "80px", marginTop: "20px" }}>{chamada.nome}</h3>

      <h4 style={{ fontSize: "60px", marginTop: "20px" }}> Comparecer ao Ministério {chamada.sala}
      </h4>
    </div>
  );
}
