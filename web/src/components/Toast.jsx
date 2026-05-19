import { useEffect, useState } from "react";

export default function Toast({ message, type, onClose }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const showTimer = requestAnimationFrame(() => setVisible(true));
    const hideTimer = setTimeout(() => setVisible(false), 2700);
    const closeTimer = setTimeout(onClose, 3000);

    return () => {
      cancelAnimationFrame(showTimer);
      clearTimeout(hideTimer);
      clearTimeout(closeTimer);
    };
  }, [onClose]);

  const colors = {
    success: "bg-green-600",
    error: "bg-red-600",
  };

  return (
    <div
      className={`fixed top-[10%] right-0 text-white p-2 m-1 rounded shadow w-[100%] transform transition-all duration-300 ease-out ${
        visible ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"
      } ${colors[type]}`}
    >
      {message}
    </div>
  );
}
