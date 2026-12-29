
import { useState, useEffect } from "react";
import axios from "axios";
import { BASE_URL } from "../config/api";
import {
  Star,
  MessageSquareQuote,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const Testimonials = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    city: "",
    rating: 5,
    message: "",
  });

  // Fetch approved testimonials
  const fetchTestimonials = async () => {
    try {
      setFetching(true);
      setError("");

      const response = await axios.get(
        `${BASE_URL}/api/testimonials/approved`
      );

      const data = response.data;

      const testimonialList = Array.isArray(data)
        ? data
        : data.testimonials || data.data || [];

      setTestimonials(testimonialList);
      setActiveIndex(0);
    } catch (err) {
      console.error("Error fetching testimonials:", err);
      setError("Unable to load testimonials. Please try again later.");
    } finally {
      setFetching(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Submit testimonial
  const submitTestimonial = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      await axios.post(`${BASE_URL}/api/testimonials`, {
        ...form,
        rating: Number(form.rating),
      });

      alert(
        "Thank you! Your testimonial has been submitted and is awaiting approval."
      );

      setForm({
        name: "",
        city: "",
        rating: 5,
        message: "",
      });

      setShowForm(false);
      await fetchTestimonials();
    } catch (err) {
      console.error("Error submitting testimonial:", err);
      alert("Unable to submit testimonial.");
    } finally {
      setLoading(false);
    }
  };

  // Carousel navigation
  const previousTestimonial = () => {
    setActiveIndex((prev) =>
      prev === 0 ? testimonials.length - 1 : prev - 1
    );
  };

  const nextTestimonial = () => {
    setActiveIndex((prev) =>
      prev === testimonials.length - 1 ? 0 : prev + 1
    );
  };

  const renderStars = (rating) => (
    <div className="flex justify-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={19}
          className={
            star <= Number(rating)
              ? "fill-[#C08A55] text-[#C08A55]"
              : "text-gray-300"
          }
        />
      ))}
    </div>
  );

  return (
    <section className="min-h-screen bg-[#faf7f2] py-16 px-5">
      <div className="max-w-6xl mx-auto">

        {!showForm ? (
          <>
            {/* Heading */}
            <div className="text-center mb-14">
              <p className="text-[#8B5E3C] uppercase tracking-[4px] text-sm mb-3">
                Customer Experiences
              </p>

              <h1 className="text-4xl md:text-5xl font-bold text-[#5a3e2b] mb-4">
                What Our Customers Say
              </h1>

              <p className="text-gray-600 max-w-2xl mx-auto">
                Every experience matters to us. Discover the stories
                and experiences shared by our valued customers.
              </p>
            </div>

            {/* Loading */}
            {fetching && (
              <div className="text-center py-16">
                <div className="animate-spin rounded-full h-10 w-10 border-4 border-[#8B5E3C] border-t-transparent mx-auto mb-4" />
                <p className="text-gray-500">
                  Loading testimonials...
                </p>
              </div>
            )}

            {/* Error */}
            {!fetching && error && (
              <div className="text-center py-12">
                <p className="text-red-600 mb-4">{error}</p>

                <button
                  onClick={fetchTestimonials}
                  className="bg-[#8B5E3C] text-white px-6 py-2 rounded-lg hover:bg-[#70492d]"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Single Testimonial Carousel */}
            {!fetching && !error && (
              <>
                {testimonials.length > 0 ? (
                  <div className="max-w-4xl mx-auto">

                    <div className="relative flex items-center gap-3 md:gap-6">

                      {/* Previous Arrow */}
                      {testimonials.length > 1 && (
                        <button
                          onClick={previousTestimonial}
                          aria-label="Previous testimonial"
                          className="shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full border border-[#c9a98c] text-[#8B5E3C] hover:bg-[#8B5E3C] hover:text-white transition flex items-center justify-center"
                        >
                          <ChevronLeft size={25} />
                        </button>
                      )}

                      {/* Testimonial Card */}
                      <div
                        key={testimonials[activeIndex]?._id || activeIndex}
                        className="flex-1 bg-white rounded-2xl shadow-lg border border-[#eadfd3] px-6 py-10 md:px-14 md:py-14 text-center animate-[fadeIn_0.4s_ease-in-out]"
                      >
                        <MessageSquareQuote
                          size={45}
                          className="text-[#c08a55] mx-auto mb-7"
                        />

                        {renderStars(
                          testimonials[activeIndex].rating || 5
                        )}

                        <p className="text-gray-700 text-base md:text-xl leading-8 md:leading-9 mt-7 mb-9">
                          "{testimonials[activeIndex].message}"
                        </p>

                        <div className="w-16 h-[2px] bg-[#c08a55] mx-auto mb-5" />

                        <h3 className="text-xl md:text-2xl font-semibold text-[#5a3e2b]">
                          {testimonials[activeIndex].name}
                        </h3>

                        {testimonials[activeIndex].city && (
                          <p className="text-gray-500 mt-2">
                            {testimonials[activeIndex].city}
                          </p>
                        )}

                        <p className="text-xs text-gray-400 mt-5">
                          {activeIndex + 1} of {testimonials.length}
                        </p>
                      </div>

                      {/* Next Arrow */}
                      {testimonials.length > 1 && (
                        <button
                          onClick={nextTestimonial}
                          aria-label="Next testimonial"
                          className="shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full border border-[#c9a98c] text-[#8B5E3C] hover:bg-[#8B5E3C] hover:text-white transition flex items-center justify-center"
                        >
                          <ChevronRight size={25} />
                        </button>
                      )}

                    </div>

                    {/* Navigation Dots */}
                    {testimonials.length > 1 && (
                      <div className="flex justify-center items-center gap-3 mt-8">
                        {testimonials.map((item, index) => (
                          <button
                            key={item._id || index}
                            onClick={() => setActiveIndex(index)}
                            aria-label={`Go to testimonial ${index + 1}`}
                            aria-current={
                              activeIndex === index ? "true" : undefined
                            }
                            className={`rounded-full transition-all duration-300 ${
                              activeIndex === index
                                ? "w-8 h-3 bg-[#8B5E3C]"
                                : "w-3 h-3 bg-[#d6c2b0] hover:bg-[#a77b57]"
                            }`}
                          />
                        ))}
                      </div>
                    )}

                  </div>
                ) : (
                  <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                    <MessageSquareQuote
                      size={45}
                      className="text-[#c08a55] mx-auto mb-4"
                    />

                    <h3 className="text-xl font-semibold text-[#5a3e2b] mb-2">
                      No Testimonials Yet
                    </h3>

                    <p className="text-gray-500">
                      Be the first to share your experience with us.
                    </p>
                  </div>
                )}

                {/* Inspire Us */}
                <div className="text-center mt-16">
                  <h2 className="text-2xl md:text-3xl font-bold text-[#5a3e2b] mb-3">
                    Have an Experience to Share?
                  </h2>

                  <p className="text-gray-600 mb-7">
                    Your feedback inspires us to keep improving.
                  </p>

                  <button
                    onClick={() => setShowForm(true)}
                    className="bg-[#8B5E3C] hover:bg-[#70492d] text-white px-10 py-3.5 rounded-lg font-semibold transition duration-300 shadow-md"
                  >
                    Inspire Us
                  </button>
                </div>
              </>
            )}
          </>
        ) : (
          /* Testimonial Form */
          <div className="max-w-3xl mx-auto">

            <button
              onClick={() => setShowForm(false)}
              className="flex items-center gap-2 text-[#8B5E3C] hover:text-[#70492d] font-medium mb-8"
            >
              <ArrowLeft size={20} />
              Back to Testimonials
            </button>

            <div className="text-center mb-10">
              <p className="text-[#8B5E3C] uppercase tracking-[4px] text-sm mb-3">
                Your Voice Matters
              </p>

              <h2 className="text-4xl font-bold text-[#5a3e2b] mb-3">
                Share Your Experience
              </h2>

              <p className="text-gray-500">
                We'd love to hear your feedback.
              </p>
            </div>

            <form
              onSubmit={submitTestimonial}
              className="bg-white shadow-lg rounded-2xl p-6 md:p-9 space-y-5 border border-[#eadfd3]"
            >
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Your Name
                </label>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 p-3 rounded-lg outline-none focus:border-[#8B5E3C]"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  City
                </label>

                <input
                  type="text"
                  name="city"
                  placeholder="Enter your city"
                  value={form.city}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 p-3 rounded-lg outline-none focus:border-[#8B5E3C]"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Your Rating
                </label>

                <select
                  name="rating"
                  value={form.rating}
                  onChange={handleChange}
                  className="w-full border border-gray-300 p-3 rounded-lg outline-none focus:border-[#8B5E3C]"
                >
                  <option value={5}>★★★★★ Excellent</option>
                  <option value={4}>★★★★☆ Very Good</option>
                  <option value={3}>★★★☆☆ Good</option>
                  <option value={2}>★★☆☆☆ Fair</option>
                  <option value={1}>★☆☆☆☆ Poor</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Your Experience
                </label>

                <textarea
                  rows="6"
                  name="message"
                  placeholder="Write your experience..."
                  value={form.message}
                  onChange={handleChange}
                  required
                  className="w-full border border-gray-300 p-3 rounded-lg outline-none focus:border-[#8B5E3C] resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="bg-[#8B5E3C] hover:bg-[#70492d] disabled:opacity-60 text-white px-8 py-3 rounded-lg font-semibold transition"
              >
                {loading ? "Submitting..." : "Submit Testimonial"}
              </button>
            </form>
          </div>
        )}

      </div>
    </section>
  );
};

export default Testimonials;

