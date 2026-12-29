import { useEffect, useState } from "react";
import axios from "axios";
import {
  CalendarDays,
  MapPin,
  Clock,
  CalendarCheck,
  CalendarRange,
  Sparkles,
} from "lucide-react";
import { BASE_URL } from "../config/api";

import eventsBanner from "../assets/images/events_banner.jpg";



const AdminEventList = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bannerFailed, setBannerFailed] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const token = localStorage.getItem("adminToken");

        if (!token) {
          throw new Error("Admin token not found. Please log in again.");
        }

        const res = await axios.get(`${BASE_URL}/api/events`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        console.log("Events API response:", res.data);

        setEvents(res.data.events || []);
      } catch (err) {
        console.error(
          "Failed to fetch events:",
          err.response?.status,
          err.response?.data || err.message
        );

        alert(
          err.response?.data?.message ||
            err.message ||
            "Failed to load events."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const resolveImageUrl = (rawUrl) => {
    if (!rawUrl || typeof rawUrl !== "string") return "";
    if (
      rawUrl.startsWith("http://") ||
      rawUrl.startsWith("https://") ||
      rawUrl.startsWith("data:") ||
      rawUrl.startsWith("blob:")
    ) {
      return rawUrl;
    }
    const cleanBase = BASE_URL.replace(/\/+$/, "");
    const cleanPath = rawUrl.startsWith("/") ? rawUrl : `/${rawUrl}`;
    return `${cleanBase}${cleanPath}`;
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not specified";
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getDateParts = (date) => {
    if (!date) return { day: "--", month: "---" };

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return { day: "--", month: "---" };
    }

    return {
      day: parsedDate.toLocaleDateString("en-GB", {
        day: "2-digit",
      }),
      month: parsedDate.toLocaleDateString("en-GB", {
        month: "short",
      }),
    };
  };

  return (
    <div
      className="relative isolate min-h-screen overflow-hidden px-4 py-10 sm:px-6 lg:px-10"
      style={{
        backgroundColor: "#f5eee3",
        backgroundImage: `
          radial-gradient(ellipse at 10% 10%, rgba(166,124,82,0.20), transparent 35%),
          radial-gradient(ellipse at 90% 30%, rgba(216,195,165,0.35), transparent 35%),
          radial-gradient(ellipse at 50% 100%, rgba(166,124,82,0.16), transparent 40%),
          linear-gradient(135deg, #faf7f2 0%, #f1e6d6 50%, #faf7f2 100%)
        `,
      }}
    >
      {/* Decorative Background */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#b58b60]/10 blur-3xl pointer-events-none" />
      <div className="absolute top-[35%] -right-40 w-[500px] h-[500px] rounded-full bg-[#8b6843]/10 blur-3xl pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.10]"
        style={{
          backgroundImage:
            "radial-gradient(#8b6843 0.7px, transparent 0.7px)",
          backgroundSize: "24px 24px",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Hero Banner */}
        <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-[#d9c2a3] mb-12 bg-[#eee0cd]">
          {!bannerFailed && eventsBanner ? (
            <img
              src={eventsBanner}
              alt="Haswani Handicrafts Fairs and Events"
              onError={() => {
                console.error("Failed to load banner image:", eventsBanner);
                setBannerFailed(true);
              }}
              className="w-full h-[230px] sm:h-[300px] lg:h-[360px] object-cover block"
            />
          ) : (
            <div className="w-full h-[230px] sm:h-[300px] lg:h-[360px] flex flex-col items-center justify-center bg-gradient-to-r from-[#5a3e2b] via-[#8b6843] to-[#5a3e2b] text-white px-6 text-center">
              <Sparkles className="mb-3 opacity-90" size={28} />
              <p className="text-2xl sm:text-3xl font-bold tracking-wide">
                Haswani Handicrafts
              </p>
              <p className="text-sm sm:text-base text-[#f5e7d3] mt-1">
                Exhibitions, Trade Fairs &amp; Craft Showcases
              </p>
            </div>
          )}
        </div>

        {/* Page Introduction */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/80 border border-[#e5d4bd] shadow-sm text-[#8b6843] text-sm font-semibold mb-5">
            <Sparkles size={16} />
            Discover Our Upcoming Events
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#5a3e2b] tracking-tight">
            Explore Our Fairs &amp; Events
          </h1>

          <div className="flex items-center justify-center gap-3 mt-5">
            <div className="w-12 h-px bg-[#a67c52]/50" />
            <div className="w-2 h-2 rounded-full bg-[#a67c52]" />
            <div className="w-12 h-px bg-[#a67c52]/50" />
          </div>

          <p className="max-w-2xl mx-auto mt-5 text-gray-600 leading-relaxed">
            Explore our exhibitions, trade fairs, and special events. Discover
            our craftsmanship and connect with us at upcoming exhibitions.
          </p>

          {!loading && events.length > 0 && (
            <div className="inline-flex items-center gap-2 mt-6 px-5 py-2 bg-[#5a3e2b] text-white rounded-full text-sm shadow-md">
              <CalendarDays size={16} />
              {events.length} {events.length === 1 ? "Event" : "Events"} Available
            </div>
          )}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <div className="w-12 h-12 border-4 border-[#e6d3b3] border-t-[#8b6843] rounded-full animate-spin" />
            <p className="mt-5 text-[#8b6843] font-medium">
              Loading events...
            </p>
          </div>
        ) : events.length === 0 ? (
          /* Empty State */
          <div className="max-w-xl mx-auto bg-white/90 rounded-3xl border border-[#eadbc8] shadow-xl px-6 py-16 text-center">
            <div className="w-20 h-20 rounded-2xl bg-[#f5eee5] flex items-center justify-center mx-auto mb-6">
              <CalendarDays size={36} className="text-[#a67c52]" />
            </div>

            <h2 className="text-2xl font-bold text-[#5a3e2b]">
              No Events Available
            </h2>

            <p className="text-gray-500 mt-3 leading-relaxed">
              There are currently no fairs or events to display. Please check
              back later for upcoming exhibitions.
            </p>
          </div>
        ) : (
          /* Event Cards */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {events.map((event, index) => {
              const start = getDateParts(event.startDate);
              

              return (
                <article
                  key={event._id || index}
                  className="group bg-white/95 backdrop-blur-sm rounded-3xl overflow-hidden border border-[#eadbc8] shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
                >
                  {/* Top Accent */}
                  <div className="h-1.5 bg-gradient-to-r from-[#5a3e2b] via-[#a67c52] to-[#d8b98c]" />

                  

                  {/* Card Content */}
                  <div className="p-6 sm:p-7">
                    <h2 className="text-xl sm:text-2xl font-bold text-[#5a3e2b] leading-snug mb-5 group-hover:text-[#9a7048] transition-colors">
                      {event.title}
                    </h2>

                    {/* Venue */}
                    <div className="flex items-start gap-3 mb-5 p-4 rounded-2xl bg-[#faf7f2] border border-[#f0e5d7]">
                      <div className="w-9 h-9 rounded-xl bg-[#eee0cd] flex items-center justify-center shrink-0">
                        <MapPin size={18} className="text-[#8b6843]" />
                      </div>

                      <div>
                        <p className="text-[11px] uppercase tracking-widest font-bold text-gray-500">
                          Venue
                        </p>
                        <p className="text-sm font-semibold text-gray-800 mt-1">
                          {event.venue || "Venue not specified"}
                        </p>
                      </div>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-3 mb-5">
                      <div className="border border-[#eee3d5] rounded-2xl p-4">
                        <div className="flex items-center gap-2 text-[#a67c52] mb-3">
                          <CalendarCheck size={17} />
                          <span className="text-xs font-bold uppercase tracking-wide">
                            Start Date
                          </span>
                        </div>

                        <p className="text-sm font-bold text-[#5a3e2b]">
                          {formatDate(event.startDate)}
                        </p>
                      </div>

                      <div className="border border-[#eee3d5] rounded-2xl p-4">
                        <div className="flex items-center gap-2 text-[#a67c52] mb-3">
                          <CalendarRange size={17} />
                          <span className="text-xs font-bold uppercase tracking-wide">
                            End Date
                          </span>
                        </div>

                        <p className="text-sm font-bold text-[#5a3e2b]">
                          {formatDate(event.endDate)}
                        </p>
                      </div>
                    </div>

                    {/* Time */}
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-[#faf7f2]">
                      <div className="w-9 h-9 rounded-xl bg-[#eee0cd] flex items-center justify-center shrink-0">
                        <Clock size={18} className="text-[#8b6843]" />
                      </div>

                      <div>
                        <p className="text-[11px] uppercase tracking-widest font-bold text-gray-500">
                          Event Timing
                        </p>

                        <p className="text-sm font-semibold text-gray-800 mt-1">
                          {event.startTime || "Not specified"} -{" "}
                          {event.endTime || "Not specified"}
                        </p>
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-6">
                      <div className="h-px flex-1 bg-[#eee3d5]" />
                      <div className="w-2 h-2 rotate-45 bg-[#c5a47e]" />
                      <div className="h-px flex-1 bg-[#eee3d5]" />
                    </div>

                    {/* Description */}
                    <div>
                      <h3 className="text-sm font-bold text-[#5a3e2b] mb-3 flex items-center gap-2">
                        <span className="w-1 h-5 rounded-full bg-[#a67c52]" />
                        About This Event
                      </h3>

                      <p className="text-sm text-gray-600 leading-7 whitespace-pre-line">
                        {event.description || "No event description available."}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Footer Note */}
        {!loading && events.length > 0 && (
          <div className="max-w-3xl mx-auto mt-16 text-center pb-8">
            <div className="inline-flex items-center justify-center gap-2 text-[#8b6843] mb-3">
              <Sparkles size={16} />
              <span className="text-xs uppercase tracking-[0.2em] font-bold">
                Haswani Handicrafts
              </span>
              <Sparkles size={16} />
            </div>

            <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
              Stay connected with us for our latest exhibitions, international
              trade fairs, and special events.
            </p>

            <div className="w-20 h-1 bg-gradient-to-r from-transparent via-[#a67c52] to-transparent mx-auto mt-6 rounded-full" />
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminEventList;