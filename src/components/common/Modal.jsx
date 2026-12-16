import { useEffect } from "react";
const Modal = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {" "}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />{" "}
      <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-gray-200 mx-4">
        {" "}
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          {" "}
          <h3 className="text-lg font-bold text-gray-800">{title}</h3>{" "}
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-all"
          >
            {" "}
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {" "}
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />{" "}
            </svg>{" "}
          </button>{" "}
        </div>{" "}
        <div className="p-5">{children}</div>{" "}
      </div>{" "}
    </div>
  );
};
export default Modal;
