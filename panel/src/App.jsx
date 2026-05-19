import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const socket = io("http://192.168.0.124:3000");

export default function App() {
  const [chamada, setChamada] = useState(null);

  useEffect(() => {
    const receberChamada = (data) => {
      console.log("CHAMADA RECEBIDA:", data);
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
      }, 15000);
    };

    socket.on("nova_chamada", receberChamada);

    return () => {
      socket.off("nova_chamada", receberChamada);
    };
  }, []);

  if (!chamada) {
    return (
      <div
        style={{
          background: "#111827",
          color: "#fff",
          height: "100%",
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "20px",
          fontWeight: 700,
        }}
      >
        Aguardando chamadas...
      </div>
    );
  }

  return (
    <div
      style={{
        background: "#b91c1c",
        color: "#fff",
        height: "100%",
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "20px",
        padding: "0 28px",
        boxSizing: "border-box",
        fontFamily: "Arial, sans-serif",
        overflow: "hidden",
        whiteSpace: "nowrap",
        lineHeight: 1,
        minWidth: 0,
      }}
    >
      <strong style={{ fontSize: "38px", flex: "0 0 auto" }}>ATENÇÃO</strong>
      <span style={{ fontSize: "24px", flex: "0 0 auto" }}>Responsável por</span>
      <strong
        style={{
          fontSize: "44px",
          overflow: "hidden",
          textOverflow: "ellipsis",
          minWidth: 0,
        }}
      >
        {chamada.nome}
      </strong>
      <span style={{ fontSize: "24px", flex: "0 0 auto" }}>comparecer ao Ministério</span>
    </div>
  );
}
