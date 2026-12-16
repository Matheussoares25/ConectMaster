const SearchBar = ({ placeholder = "Pesquisar...", value, onChange }) => {
  return (
    <div className="relative w-full max-w-md">
      {" "}
      <input
        type="text"
        placeholder={placeholder}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
      />{" "}
    </div>
  );
};
export default SearchBar;
