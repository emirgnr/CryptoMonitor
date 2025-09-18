import { RefreshCw } from "lucide-react";

export default function RefreshFAB({ onClick }) {
  const handleClick = () => {
    if (typeof onClick === "function") {
      onClick();
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="fixed right-4 bottom-20 sm:bottom-6 sm:right-6 z-30 rounded-full h-12 w-12 grid place-items-center bg-accent/90 hover:bg-accent text-bg shadow-soft"
    >
      <RefreshCw className="h-5 w-5" />
    </button>
  );
}
