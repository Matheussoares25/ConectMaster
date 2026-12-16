import { useState, useEffect } from "react";
const Toast = ({ message, type = "info", autoClose = 3000 }) => {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), autoClose);
    return () => clearTimeout(timer);
  }, [autoClose]);
  if (!visible) return null;
  const colors = {
    success: "bg-green-100 text-green-800 border-green-200",
    error: "bg-red-100 text-red-800 border-red-200",
    warning: "bg-yellow-100 text-yellow-800 border-yellow-200",
    info: "bg-blue-100 text-blue-800 border-blue-200",
  };
  return (
    <div
      className={`fixed bottom-4 right-4 z-50 p-4 rounded-lg border shadow-lg ${colors[type]}`}
    >
      {" "}
      <div className="flex items-center gap-3">
        {" "}
        <span className="text-sm font-medium">{message}</span>{" "}
        <button
          onClick={() => setVisible(false)}
          className="w-6 h-6 rounded-full flex items-center justify-center text-xs hover:bg-current hover:text-white transition-colors"
        >
          {" "}
          ×{" "}
        </button>{" "}
      </div>{" "}
    </div>
  );
};
export default Toast;
