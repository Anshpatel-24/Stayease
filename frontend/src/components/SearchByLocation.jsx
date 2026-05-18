import axios from "axios";
import { useState, useEffect, useRef } from "react";
import { FaSearchLocation } from "react-icons/fa";
import { MdLocationPin } from "react-icons/md";
import SortFilter from "./SortFilter";

const SearchByLocation = ({ homes, setHomes, setLoading }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionRef = useRef(null);

  const [district, setDistrict] = useState("");
  const [sort, setSort] = useState({ price: undefined, rating: undefined });

  // NEW: State to track the currently highlighted suggestion index via keyboard
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);

  const [locationSuggestions, setLocationSuggestions] = useState([
    "Surat",
    "Mehsana",
    "Ahemdabad",
    "Patan",
  ]);

  useEffect(() => {
    const getDistrictName = async () => {
      try {
        const response = await axios.get(`/api/store/`, {
          withCredentials: true,
        });

        let loc = response.data.districtLocation;

        let locations = loc
          .map((item) => item.district)
          .filter((district) => district !== undefined);

        setLocationSuggestions([
          ...new Set(locations.map((district) => district.toLowerCase())),
        ]);
      } catch (error) {
        console.error("Failed to fetch locations", error);
      }
    };

    getDistrictName();
  }, []);

  // Handle location filtering
  useEffect(() => {
    if (district.length > 0) {
      const filteredSuggestions = locationSuggestions.filter((loc) =>
        loc.toLowerCase().includes(district.toLowerCase()) && 
        loc.toLowerCase() !== district.toLowerCase() // Don't show if it's already an exact match
      );
      setSuggestions(filteredSuggestions);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
    // NEW: Reset active index whenever the user types something new
    setActiveSuggestionIndex(-1);
  }, [district, locationSuggestions]);

  // NEW: Handle Keyboard Navigation
  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault(); // Prevent cursor from moving in input
      // Move down the list, but stop at the last item
      setActiveSuggestionIndex((prevIndex) =>
        prevIndex < suggestions.length - 1 ? prevIndex + 1 : prevIndex
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      // Move up the list, but stop at the first item
      setActiveSuggestionIndex((prevIndex) =>
        prevIndex > 0 ? prevIndex - 1 : 0
      );
    } else if (e.key === "Enter") {
      // If a suggestion is highlighted, select it
      if (activeSuggestionIndex >= 0 && activeSuggestionIndex < suggestions.length) {
        e.preventDefault(); // Prevent form from submitting early
        setDistrict(suggestions[activeSuggestionIndex]);
        setShowSuggestions(false);
        setActiveSuggestionIndex(-1);
      }
    } else if (e.key === "Escape") {
      // Close suggestions on Escape
      setShowSuggestions(false);
      setActiveSuggestionIndex(-1);
    }
  };

  const handelSearchHome = async (e) => {
    e.preventDefault();
    setSort({ price: undefined, rating: undefined });
    setShowSuggestions(false); // Ensure suggestions close on search

    try {
      const response = await axios.get(`/api/store/?district=${district}`, {
        withCredentials: true,
      });
      setHomes(response.data.regesteredHomes || []);
    } catch (err) {
      console.error("Error fetching homes:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form
        className="w-full sm:p-4 p-2 bg-sky-100 sm:rounded-xl rounded-lg shadow-lg flex flex-row items-center gap-2 animate__animated animate__backInLeft z-10"
        onSubmit={handelSearchHome}
      >
        <div className="relative flex-1 w-full" ref={suggestionRef}>
          <div className="flex items-center">
            <MdLocationPin className="sm:text-2xl text-xl mr-2 text-blue-500" />

            <input
              type="text"
              placeholder="Enter Location"
              className="w-full text-sm sm:text-base focus:outline-none sm:p-2 p-1 bg-blue-50 rounded-lg capitalize"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              onKeyDown={handleKeyDown} // NEW: Attached the keyboard listener
            />
          </div>
          {showSuggestions && suggestions.length > 0 && (
            <ul
              className="absolute left-6.5 sm:left-7.5 right-0 text-sm sm:text-base bg-white mt-1 rounded-md shadow-md block"
            >
              {suggestions.map((loc, index) => {
                // Determine if this item is the currently active one
                const isActive = index === activeSuggestionIndex;
                return (
                  <li
                    key={index}
                    // Apply a specific background color if active
                    className={`sm:px-4 px-2 sm:py-2 py-1 cursor-pointer capitalize transition-colors duration-150
                      ${isActive && "bg-blue-100 text-blue-700 font-semibold rounded" }
                    `}
                    onClick={() => {
                      setDistrict(loc);
                      setShowSuggestions(false);
                      setActiveSuggestionIndex(-1);
                    }}
                    onMouseEnter={() => setActiveSuggestionIndex(index)} // Optional: Sync mouse hover with keyboard state
                  >
                    {loc}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <button
          type="submit"
          className="text-xs sm:text-sm md:text-base bg-blue-600 text-white md:px-4 px-3 py-2 rounded-lg flex items-center gap-2 active:scale-90 hover:scale-105 transition-transform cursor-pointer"
        >
          <FaSearchLocation />
          <span className="sm:block hidden">Search Homes</span>
        </button>
      </form>

      <SortFilter
        setHomes={setHomes}
        setLoading={setLoading}
        district={district}
        sort={sort}
        setSort={setSort}
      ></SortFilter>
    </>
  );
};

export default SearchByLocation;