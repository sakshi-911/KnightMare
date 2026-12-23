import { useEffect } from "react";
import { FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight } from "react-icons/fi";

const ReplayControls = ({ ply, last, onChange }) => {
  useEffect(() => {
    const onKey = (event) => {
      if (event.target.closest?.(".board, input, textarea, select")) return;
      if (event.key === "ArrowLeft" && ply > 0) onChange(ply - 1);
      else if (event.key === "ArrowRight" && ply < last) onChange(ply + 1);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ply, last, onChange]);

  const buttons = [
    ["First position", 0, <FiChevronsLeft size={18} />, ply === 0],
    ["Previous move", ply - 1, <FiChevronLeft size={18} />, ply === 0],
    ["Next move", ply + 1, <FiChevronRight size={18} />, ply === last],
    ["Latest position", last, <FiChevronsRight size={18} />, ply === last],
  ];
  return (
    <div className="grid grid-cols-4 gap-1">
      {buttons.map(([label, target, icon, disabled]) => (
        <button key={label} type="button" aria-label={label} title={label} disabled={disabled} onClick={() => onChange(target)} className="btn px-0">
          {icon}
        </button>
      ))}
    </div>
  );
};

export default ReplayControls;
