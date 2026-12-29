
import { useState, useEffect } from "react";
import axios from "axios";
import bg from "../assets/inspiration/bg.jpg";
import { BASE_URL } from "../config/api";

// Default testimonials
const defaultTestimonials = [];

export default function Inspirations() {
  const [testimonials, setTestimonials] = useState(defaultTestimonials);
  const [index, setIndex] = useState(0);

  // Fetch approved testimonials
  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const res = await axios.get(
          `${BASE_URL}/api/testimonials/approved`
        );

        if (Array.isArray(res.data) && res.data.length > 0) {
          setTestimonials([
            ...defaultTestimonials,
            ...res.data,
          ]);
        }
      } catch (err) {
        console.error("Error fetching testimonials:", err);
      }
    };

    fetchTestimonials();
  }, []);

  // Automatic testimonial slider
  useEffect(() => {
    if (testimonials.length <= 1) return;

    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [testimonials.length]);

  const activeTestimonial = testimonials[index];

  return (
    <section
      className="relative min-h-screen w-full bg-cover bg-center flex items-center justify-center py-16"
      style={{ backgroundImage: `url(${bg})` }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-white/70" />

      {/* Content */}
      <div className="relative z-10 max-w-4xl w-full text-center px-6">

        <h2 className="tracking-[0.4em] text-xl md:text-2xl mb-4 text-gray-700">
          AWESOME INSPIRATIONS
        </h2>

        <div className="w-24 h-[1px] bg-gray-400 mx-auto mb-6" />

        <p className="text-sm md:text-base text-gray-600 mb-10">
          Our inspiration is our client success and their trust in our
          products and services. Keep inspiring us!!
        </p>

        {/* Testimonial Card */}
        <div className="bg-white/90 shadow-lg rounded-lg px-6 md:px-10 py-8 min-h-[220px] flex flex-col justify-center">

          {activeTestimonial ? (
            <>
              <p className="italic text-gray-700 text-base md:text-lg leading-8">
                "{activeTestimonial.message}"
              </p>

              <div className="mt-6 text-gray-600 font-semibold">
                {activeTestimonial.name}
                {activeTestimonial.city &&
                  ` - ${activeTestimonial.city}`}
              </div>

              <div className="mt-2 text-yellow-500 text-xl">
                {"⭐".repeat(
                  Math.min(5, Math.max(0, Number(activeTestimonial.rating) || 0))
                )}
              </div>
            </>
          ) : (
            <p className="text-gray-600 italic">
              Be the first to inspire us with your experience!
            </p>
          )}

        </div>

        {/* Navigation Dots */}
        {testimonials.length > 1 && (
          <div className="flex justify-center gap-3 mt-6">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                aria-label={`Go to testimonial ${i + 1}`}
                className={`h-3 w-3 rounded-full transition ${
                  i === index
                    ? "bg-[#b89b72]"
                    : "bg-gray-400"
                }`}
              />
            ))}
          </div>
        )}

        {/* Inspire Us Button */}
        <button
          type="button"
          className="mt-10 bg-[#b89b72] text-white px-10 py-3 tracking-[0.3em] text-xs hover:opacity-90 transition"
        >
          INSPIRE US
        </button>

      </div>
    </section>
  );
}
