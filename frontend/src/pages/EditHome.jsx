import { useState, useEffect } from "react";
import axios from "axios";
import Nav from "../components/Nav";
import { useParams, useNavigate } from "react-router-dom";
import ErrorDisplay from "../components/ErrorDisplay";
import Sidebar from "../components/Sidebar";
import { toast } from "react-toastify";

import { FaPencil } from "react-icons/fa6";
import { FaMapMarkedAlt, FaLocationArrow, FaSearchLocation } from "react-icons/fa";

const EditHome = () => {
  const { homeId } = useParams();
  const navigate = useNavigate();
  const isEditing = !!homeId;

  const [formData, setFormData] = useState({
    houseName: "",
    price: "",
    location: "",
    district: "",
    state: "",
    location_Link: "",
    rating: "",
    description: "",
  });

  const [photoItems, setPhotoItems] = useState([]);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  const [previewLink, setPreviewLink] = useState(null);
  const [embedUrl, setEmbedUrl] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);

  useEffect(() => {
    if (isEditing && homeId) {
      fetchHomeData();
    }
  }, [homeId, isEditing]);

  const fetchHomeData = async () => {
    try {
      const response = await axios.get(`/api/host/edit/${homeId}`, {
        withCredentials: true,
      });
      const home = response.data.home;
      setFormData({
        houseName: home.houseName,
        price: home.price,
        location: home.location,
        district: home.district,
        state: home.state,
        location_Link: home.location_Link,
        rating: home.rating,
        description: home.description,
      });

      const existingPaths = home.photos;

      setPhotoItems(
        existingPaths.map((p, i) => ({
          id: `existing-${i}`,
          type: "existing",
          path: p,
          previewUrl: `http://localhost:8000/${p}`,
        })),
      );
    } catch (err) {
      console.error("Error fetching home:", err);
      navigate("/host/list");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length) {
      const items = files.map((file, i) => ({
        id: `new-${Date.now()}-${i}`,
        type: "new",
        file,
        previewUrl: URL.createObjectURL(file),
      }));
      setPhotoItems((prev) => [...prev, ...items]);
    }
  };

  // OPTION 1: Generate Link from Text
  const handleGenerateFromText = () => {
    const { location, district, state } = formData;

    if (!location && !district) {
      toast.error("Please enter a Location or District first!");
      return;
    }

    const addressParts = [location, district, state].filter(Boolean).join(", ");
    const mapQuery = encodeURIComponent(addressParts);
    
    const generatedLink = `https://maps.google.com/maps?q=${mapQuery}`;
    const iframeUrl = `https://maps.google.com/maps?q=${mapQuery}&output=embed`;
    
    setPreviewLink(generatedLink);
    setEmbedUrl(iframeUrl);
  };

  // OPTION 2: Get Live GPS Location
  const handleGetLiveLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        
        const generatedLink = `https://maps.google.com/maps?q=${latitude},${longitude}`;
        const iframeUrl = `https://maps.google.com/maps?q=${latitude},${longitude}&output=embed`;
        
        setPreviewLink(generatedLink);
        setEmbedUrl(iframeUrl);
        setLocationLoading(false);
        toast.success("Live Location Fetched!");
      },
      (error) => {
        console.error("Error getting location:", error);
        toast.error("Unable to retrieve your Location. Please check browser permissions.");
        setLocationLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // NEW: Smart function to update the embedded map when the user pastes a new link
  const handlePreviewLinkChange = (e) => {
    const newLink = e.target.value;
    setPreviewLink(newLink);

    let mapQuery = "";

    try {
      // 1. Try to extract from a standard Place URL (e.g., .../place/Surat,+Gujarat/...)
      if (newLink.includes("/place/")) {
        const match = newLink.match(/\/place\/([^/]+)/);
        if (match && match[1]) mapQuery = match[1];
      } 
      // 2. Try to extract from a Search URL with query parameters (e.g., ...?q=Surat...)
      else if (newLink.includes("q=") || newLink.includes("query=")) {
        const urlObj = new URL(newLink);
        mapQuery = urlObj.searchParams.get("q") || urlObj.searchParams.get("query");
      } 
      // 3. Try to extract latitude and longitude coordinates (e.g., ...@21.1702,72.8311...)
      else if (newLink.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/)) {
        const match = newLink.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
        if (match) mapQuery = `${match[1]},${match[2]}`;
      }

      // If we successfully found the place name or coordinates, update the iframe!
      if (mapQuery) {
        setEmbedUrl(`https://maps.google.com/maps?q=${mapQuery}&output=embed`);
      }
    } catch (err) {
      // Fail silently if they are just typing or pasting an incomplete/invalid URL
      console.log("Waiting for a valid Google Maps URL format...");
    }
  };

  const handleConfirmLink = () => {
    setFormData((prev) => ({
      ...prev,
      location_Link: previewLink, 
    }));
    setPreviewLink(null);
    setEmbedUrl(null);
    toast.success("Location Link set Successfully!");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors([]);

    const data = new FormData();
    data.append("houseName", formData.houseName);
    data.append("price", formData.price);
    data.append("location", formData.location);
    data.append("district", formData.district);
    data.append("state", formData.state);
    data.append("location_Link", formData.location_Link);
    data.append("rating", formData.rating);
    data.append("description", formData.description);

    photoItems
      .filter((item) => item.type === "new")
      .forEach((item) => data.append("NewPhotos", item.file));

    const photoOrder = photoItems.map((item) =>
      item.type === "existing"
        ? { type: "existing", path: item.path }
        : { type: "new" },
    );

    data.append("photoOrder", JSON.stringify(photoOrder));

    if (isEditing) {
      data.append("id", homeId);
    }

    try {
      const response = isEditing
        ? await axios.put("/api/host/edit", data, {
            withCredentials: true,
          })
        : await axios.post("/api/host/add-home", data, {
            withCredentials: true,
          });

      navigate("/host/list");
      toast.success(response.data.message);
    } catch (err) {
      const errorMessages = err.response?.data?.error
        ? [err.response.data.error]
        : ["Error saving home"];
      setErrors(errorMessages);
      toast.error(errorMessages[0][0]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Nav
        currentPage={isEditing ? "edit-home" : "addHome"}
        setFormData={setFormData}
        setPhotoItems={setPhotoItems}
        isEditing={isEditing}
      />
      <Sidebar
        currentPage={isEditing ? "edit-home" : "addHome"}
        setFormData={setFormData}
        setPhotoItems={setPhotoItems}
        isEditing={isEditing}
      />

      <main className="container max-w-2xl mx-auto px-4 py-8 animate__animated animate__backInDown">
        <div className="bg-white p-5 sm:p-8 shadow-lg rounded-2xl">
          <h2 className="sm:text-2xl text-xl text-blue-800 font-bold text-center mb-6">
            {isEditing ? "Edit" : "Register"} Your Home on StayEase
          </h2>

          <form className="space-y-4 pb-3" onSubmit={handleSubmit}>
            <ErrorDisplay errors={errors} />

            <div className="relative">
              <span
                className={`${formData.houseName ? "text-blue-500" : "text-sky-300"} absolute inset-y-0 left-0 flex items-center pl-3`}
              >
                <i className="fa-solid fa-house"></i>
              </span>
              <input
                type="text"
                name="houseName"
                value={formData.houseName}
                onChange={handleChange}
                placeholder="Enter your House Name"
                className="w-full pl-10 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-blue-300 focus:ring-2 capitalize"
                required
              />
            </div>

            <div className="relative">
              <span
                className={`${formData.price ? "text-blue-500" : "text-sky-300"} absolute inset-y-0 left-0 flex items-center pl-3`}
              >
                <i className="fa-solid fa-rupee-sign pl-0.5"></i>
              </span>
              <input
                type="number"
                min={0}
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="Enter Price per Night"
                className="w-full pl-10 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-blue-300 focus:ring-2"
                required
              />
            </div>

            <div className="relative">
              <span
                className={`${formData.location ? "text-blue-500" : "text-sky-300"} absolute inset-y-0 left-0 flex items-center pl-3`}
              >
                <i className="fa-solid fa-location-dot pl-0.5"></i>
              </span>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Enter Location"
                className="w-full pl-10 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-blue-300 focus:ring-2 capitalize"
                required
              />
            </div>

            <div className="flex gap-3 relative">
              <input
                type="text"
                name="district"
                value={formData.district}
                onChange={handleChange}
                placeholder="District"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-blue-300 focus:ring-2 capitalize"
                required
              />

              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                placeholder="State"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-blue-300 focus:ring-2 capitalize"
              />
            </div>

            {/* Link Generation Area */}
            <div className="flex flex-col gap-2">
              <div className="relative flex items-center">
                <span
                  className={`${formData.location_Link ? "text-blue-500" : "text-sky-300"} absolute inset-y-0 left-0 flex items-center pl-3`}
                >
                  <FaMapMarkedAlt />
                </span>
                <input
                  type="text"
                  name="location_Link"
                  value={formData.location_Link}
                  onChange={handleChange}
                  placeholder="House Location Link"
                  className="w-full pl-10 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-blue-300 focus:ring-2"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-2 w-full mt-1">
                <button
                  type="button"
                  onClick={handleGetLiveLocation}
                  disabled={locationLoading}
                  className="flex-1 flex items-center justify-center gap-2 text-xs sm:text-sm bg-indigo-50 hover:bg-indigo-100 text-indigo-700 py-2 px-3 rounded-lg transition-colors font-medium border border-indigo-200 disabled:opacity-60 cursor-pointer"
                >
                  <FaLocationArrow />
                  {locationLoading ? "Fetching..." : "Use Live GPS"}
                </button>
                <button
                  type="button"
                  onClick={handleGenerateFromText}
                  className="flex-1 flex items-center justify-center gap-2 text-xs sm:text-sm bg-sky-50 hover:bg-sky-100 text-sky-700 py-2 px-3 rounded-lg transition-colors font-medium border border-sky-200 cursor-pointer"
                >
                  <FaSearchLocation />
                  Search from Location Text
                </button>
              </div>

              {/* Preview UI */}
              {previewLink !== null && (
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex flex-col gap-4 animate__animated  animate__zoomInDown mt-2">
                  
                  {/* Embedded Map iframe */}
                  {embedUrl && (
                    <div className="w-full rounded-md overflow-hidden border border-blue-200 shadow-sm transition-all duration-300">
                      <iframe
                        title="Map Preview"
                        width="100%"
                        height="250"
                        style={{ border: 0 }}
                        loading="lazy"
                        allowFullScreen
                        referrerPolicy="no-referrer-when-downgrade"
                        src={embedUrl}
                      ></iframe>
                    </div>
                  )}

                  <div>
                    <p className="text-sm text-gray-800 font-medium mb-1">
                      1. If the exact house is missing, paste your accurate map link here :
                    </p>
                    {/* MODIFIED: Bound onChange to our new smart function */}
                    <input 
                      type="text" 
                      value={previewLink} 
                      onChange={handlePreviewLinkChange}
                      className="w-full px-3 py-2 text-sm border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                      placeholder="Paste your exact map link here..."
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row gap-1 sm:gap-3 sm:items-center">
                    <p className="text-sm text-gray-800 font-medium mb-1">
                      2. Test the current link in Maps :
                    </p>
                    <a 
                      href={previewLink} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="inline-block bg-blue-100 text-blue-700 border border-blue-300 hover:bg-blue-200 px-3 py-1.5 rounded-md text-sm transition-colors text-center"
                    >
                      Open Google Maps
                    </a>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-2 mt-1">
                    <button
                      type="button"
                      onClick={handleConfirmLink}
                      className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer sm:w-[70%]"
                    >
                      Confirm & Save Link
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewLink(null);
                        setEmbedUrl(null);
                      }}
                      className="bg-red-400 hover:bg-red-500 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer sm:w-[30%]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="relative mt-4">
              <span
                className={`${formData.rating ? "text-blue-500" : "text-sky-300"} absolute inset-y-0 left-0 flex items-center pl-3`}
              >
                <i className="fa-solid fa-star-half-stroke"></i>
              </span>
              <input
                type="text"
                name="rating"
                value={formData.rating}
                onChange={handleChange}
                placeholder="Enter Rating (1-5)"
                className="w-full pl-10 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-blue-300 focus:ring-2"
                required
              />
            </div>

            {/* Rest of the form inputs (Photos, Description, Submit button)... */}
            <div className="relative">
              <label htmlFor="photos" className="text-blue-600 font-medium block mb-2">House Photo</label>
              <span style={{ top: "43px" }} className={`${photoItems.length !== 0 ? "text-blue-500" : "text-sky-300"} absolute left-0 flex items-center pl-3.5`}>
                <i className="fa-regular fa-image"></i>
              </span>
              <input
                id="photos"
                type="file"
                name="photos"
                onChange={handlePhotoChange}
                accept="image/jpg, image/jpeg, image/png"
                className={`w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:pl-10 file:rounded-s-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50   border border-gray-300 rounded-lg file:cursor-pointer cursor-pointer ${photoItems.length !== 0 ? "file:text-blue-500 hover:file:bg-blue-100" : "file:text-sky-400 hover:file:bg-sky-100"}`}
                multiple
              />
              {photoItems.length > 0 && (
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
                  {photoItems.map((item, idx) => (
                    <div key={item.id} className={`${idx === 0 ? "bg-yellow-100" : "bg-blue-100"} relative mb-4 rounded-lg`}>
                      <img src={item.previewUrl} alt={`Preview ${idx + 1}`} className="w-full h-32 object-contain rounded-lg" />
                      {photoItems.length > 1 && (
                        <button type="button" onClick={() => { setPhotoItems((prev) => prev.filter((it) => it.id !== item.id)); }} className="absolute top-0 right-0 bg-red-500 text-white rounded-se-lg rounded-es-lg px-2.5 text-md pb-1 cursor-pointer">x</button>
                      )}
                      {idx === 0 && (
                        <span className="absolute -bottom-4 w-full text-center bg-yellow-300 text-xs sm:text-sm px-2 py-1 rounded-b-lg font-bold text-orange-700">Main Photo</span>
                      )}
                      {idx !== 0 && (
                        <button type="button" onClick={() => { setPhotoItems((prev) => { const itemToMove = prev.find((it) => it.id === item.id); const others = prev.filter((it) => it.id !== item.id); return [itemToMove, ...others]; }); }} className="absolute -bottom-4 w-full bg-blue-500 text-white text-xs sm:text-sm py-1 px-2 rounded-b-lg cursor-pointer font-semibold">Set Main Photo</button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="relative">
              <span className={`${formData.description ? "text-blue-500" : "text-sky-300"} absolute left-2 top-3 flex items-center`}>
                <FaPencil />
              </span>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter House Description"
                className="w-full pl-7 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-blue-300 focus:ring-2 min-h-11"
                rows="5"
              ></textarea>
            </div>

            <button type="submit" disabled={loading} className="bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition duration-300 flex justify-center justify-self-center w-3/5 cursor-pointer disabled:opacity-50 hover:scale-105 active:scale-95">
              {loading ? "Saving..." : isEditing ? "Update Home" : "Add Home"}
            </button>
          </form>
        </div>
      </main>
    </>
  );
};

export default EditHome;