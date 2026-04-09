import { useEffect } from "react";

export default function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, []);

  const colors = {
    success: "bg-green-600",
    error: "bg-red-600",
  };

  return (
    <div className={`fixed bottom-[50%] text-white px-4 py-2 rounded shadow w-full ${colors[type]}`}>
      {message}
    </div>
  );
}