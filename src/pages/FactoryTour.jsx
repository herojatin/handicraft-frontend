
import { useState, useEffect, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
} from "lucide-react";

// Import all factory images
const imageModules = import.meta.glob("../assets/factorytour/*", {
  eager: true,
  import: "default",
});

// Get image URLs and sort alphabetically
const images = Object.entries(imageModules)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, image]) => image);

const FactoryTour = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [transitioning, setTransitioning] = useState(false);
  const [direction, setDirection] = useState("next");

  const changeImage = useCallback((dir) => {
    if (transitioning || images.length <= 1) return;

    setDirection(dir);
    setTransitioning(true);

    setTimeout(() => {
      setCurrentIndex((prev) =>
        dir === "next"
          ? (prev + 1) % images.length
          : (prev - 1 + images.length) % images.length
      );

      setTransitioning(false);
    }, 350);
  }, [transitioning]);

  const handlePrevious = useCallback(() => {
    changeImage("prev");
  }, [changeImage]);

  const handleNext = useCallback(() => {
    changeImage("next");
  }, [changeImage]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") handlePrevious();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "Escape") window.history.back();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handlePrevious, handleNext]);

  if (!images.length) {
    return (
      <div className="h-screen flex items-center justify-center bg-black text-white">
        No factory images found.
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black overflow-hidden">

      {/* Main Image */}
      <div className="absolute inset-0">

        <img
          key={currentIndex}
          src={images[currentIndex]}
          alt={`Factory Tour ${currentIndex + 1}`}
          className={`w-full h-full object-contain transition-all duration-700 ease-in-out
            ${
              transitioning
                ? direction === "next"
                  ? "opacity-0 scale-110 -translate-x-8"
                  : "opacity-0 scale-110 translate-x-8"
                : "opacity-100 scale-100 translate-x-0"
            }`}
        />

        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/50 pointer-events-none" />

      </div>

      {/* Back Button */}
      <button
        onClick={() => window.history.back()}
        className="absolute top-5 left-5 md:top-8 md:left-8 z-20
        flex items-center gap-2 px-4 py-3
        bg-black/40 hover:bg-black/70 backdrop-blur-md
        text-white rounded-full border border-white/20
        transition-all duration-300 hover:scale-105"
      >
        <ArrowLeft size={21} />
        <span className="text-sm font-medium">Back</span>
      </button>

      {/* Factory Tour Heading */}
      <div className="absolute top-7 left-1/2 -translate-x-1/2 z-10 text-center">
        <h1 className="text-white text-xl md:text-3xl font-semibold tracking-wider drop-shadow-lg">
          FACTORY TOUR
        </h1>
        <div className="w-12 h-[2px] bg-white/80 mx-auto mt-2" />
      </div>

      {/* Previous Button */}
      <button
        onClick={handlePrevious}
        disabled={transitioning}
        aria-label="Previous image"
        className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20
        w-11 h-11 md:w-14 md:h-14
        flex items-center justify-center
        rounded-full bg-black/35 hover:bg-white/90
        text-white hover:text-[#5a3e2b]
        border border-white/30 backdrop-blur-md
        transition-all duration-300 hover:scale-110
        disabled:opacity-40"
      >
        <ChevronLeft size={32} />
      </button>

      {/* Next Button */}
      <button
        onClick={handleNext}
        disabled={transitioning}
        aria-label="Next image"
        className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20
        w-11 h-11 md:w-14 md:h-14
        flex items-center justify-center
        rounded-full bg-black/35 hover:bg-white/90
        text-white hover:text-[#5a3e2b]
        border border-white/30 backdrop-blur-md
        transition-all duration-300 hover:scale-110
        disabled:opacity-40"
      >
        <ChevronRight size={32} />
      </button>

      {/* Bottom Image Counter */}
      <div className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20
      flex flex-col items-center gap-3">

        <div className="flex items-center gap-3 text-white">
          <span className="text-2xl font-light tracking-widest">
            {String(currentIndex + 1).padStart(2, "0")}
          </span>

          <span className="w-10 h-[1px] bg-white/60" />

          <span className="text-sm text-white/70 tracking-widest">
            {String(images.length).padStart(2, "0")}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-32 md:w-48 h-[2px] bg-white/30 overflow-hidden">
          <div
            className="h-full bg-white transition-all duration-500"
            style={{
              width: `${((currentIndex + 1) / images.length) * 100}%`,
            }}
          />
        </div>

      </div>

    </div>
  );
};

export default FactoryTour;
