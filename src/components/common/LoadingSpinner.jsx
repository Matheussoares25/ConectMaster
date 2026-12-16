const LoadingSpinner = ({ size = "md", className = "" }) => {
  const sizes = { sm: "w-4 h-4", md: "w-6 h-6", lg: "w-8 h-8" };
  return (
    <div className={`animate-spin rounded-full ${sizes[size]} ${className}`}>
      {" "}
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />{" "}
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.25a1.25 1.25 0 11-2.5 0 1.25 1.25 0 012.5 0z"
      />{" "}
    </div>
  );
};
export default LoadingSpinner;
