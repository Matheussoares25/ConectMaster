const Badge = ({ variant = "secondary", children }) => {
  const variants = {
    success: "bg-success text-white",
    warning: "bg-warning text-dark",
    error: "bg-danger text-white",
    info: "bg-info text-white",
    primary: "bg-primary text-white",
    secondary: "bg-secondary text-white",
    default: "bg-light text-dark border border-secondary",
  };
  return <span className={`badge ${variants[variant]}`}>{children}</span>;
};
export default Badge;
