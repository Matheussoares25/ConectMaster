const FilterChips = ({ chips }) => {
  return (
    <div className="flex flex-wrap gap-2">
      {" "}
      {chips.map((chip) => (
        <button
          key={chip.value}
          onClick={() => chip.onSelect(chip.value)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
            chip.selected
              ? "bg-blue-500 text-white border-blue-500"
              : "bg-white text-gray-600 border-gray-300 hover:bg-gray-50"
          }`}
        >
          {" "}
          {chip.label}{" "}
        </button>
      ))}{" "}
    </div>
  );
};
export default FilterChips;
