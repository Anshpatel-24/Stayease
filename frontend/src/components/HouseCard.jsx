import { Link, useNavigate } from "react-router-dom";
import FavouriteButton from "./FavouriteButton";
import { useContext, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";

import { IoHeartCircleOutline, IoHeart } from "react-icons/io5";
import { toast } from "react-toastify";

const HouseCard = ({
  home,
  currentPage,
  handleRemoveFavourite,
  handleFavouriteChange,
  handleDeleteHome,
  userFavourites,
}) => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  // const { getCurrentUser, user } = useContext(AuthContext);

  // if (user && user.userType === "guest") {
  //   useEffect(() => {
  //     getCurrentUser();

  //     // console.log("test");
  //   }, []);

  //   var userFavourites = user.favourites;
  // }

  const HeartButtonHandler = () => {
    if (user) {
      if (user.userType === "guest") {
        if (currentPage === "favourites") {
          handleRemoveFavourite(home._id);
        } else {
          userFavourites.includes(home._id)
            ? navigate("/favourites")
            : navigate(`/homes/${home._id}`);
        }
      } else {
        toast.warn("You are HOST. This Feature is Only for Guest User.");
      }
    } else {
      navigate(`/homes/${home._id}`);
      // alert("Please Login First !!!");
    }
  };

  return (
    <>
      <div
        key={home._id}
        className="bg-gray-50 hover:bg-sky-100 hover:text-blue-600 sm:p-4 p-2 rounded-lg shadow-md hover:shadow-xl hover:scale-104 transition duration-300 relative animate__animated animate__bounceIn"
      >
        <div className="relative">
          <img
            src={`http://localhost:8000/${home.photos[0]}`}
            alt={home.houseName}
            className="w-full sm:h-48 h-28 object-fill rounded-lg sm:mb-4 mb-2"
          />
          <span className="absolute bottom-1.5 left-1.5 sm:text-base text-xs bg-blue-100 rounded-xl p-0.5 pr-2 sm:pl-1 opacity-85 hover:opacity-100 text-blue-800">
            <span className="sm:text-sm relative sm:bottom-0.5 mr-1">⭐</span>
            {Math.round(home.rating * 10) / 10}
          </span>

          {user && (userFavourites || []).includes(home._id) ? (
            <IoHeart
              onClick={HeartButtonHandler}
              className="absolute bottom-1.5 right-1.5 text-xl sm:text-3xl p-0.5 sm:p-1 rounded-full opacity-90 cursor-pointer text-red-500 ring-2 ring-red-500 hover:ring-red-300 bg-pink-100"
            />
          ) : (
            <IoHeartCircleOutline
              onClick={HeartButtonHandler}
              className="absolute bottom-1 sm:bottom-1.25 right-1 sm:right-1.25 text-2xl sm:text-4xl rounded-full cursor-pointer text-white opacity-85 bg-blue-300"
            />
          )}
        </div>

        <div className="space-y-2">
          <h3 className="sm:text-xl text-base truncate font-semibold mb-2 capitalize">
            {home.houseName}
          </h3>
          <p className="text-gray-600 truncate sm:text-base text-xs capitalize">
            <span className="font-medium">Location : </span>
            {home.location
              .replaceAll(" , ", ",")
              .replaceAll(" ,", ",")
              .replaceAll(", ", ",")
              .replaceAll(",", ", ")}
            , {home.district}
            {home.state && ","} {home.state}
          </p>
          <p className="text-gray-600 sm:text-base text-xs capitalize truncate">
            <span className="font-medium">District : </span>
            {home.district}
          </p>

          {/* <div className="text-orange-400 font-bold sm:text-xl text-xs mt-2 bg-amber-100 text-center absolute left-0 right-0  rounded-t-xl">
            ₹ {home.price} / Month
          </div>
          <div className="mb-11 sm:mb-16"></div> */}

          {/* <div
            className="text-green-400 font-bold sm:text-xl text-xs mt-4 mb-4 py-1 bg-green-100 text-center 
                -mx-2 sm:-mx-4 w-[calc(100%+1rem)] sm:w-[calc(100%+2rem)] 
                border-y-2 border-green-200 shadow-md shadow-green-200"
          >
            ₹ {home.price} / Month
          </div> */}

          {/* --- 3D Price Ribbon --- */}
          <div className="relative w-full h-8 sm:h-12 my-2 sm:my-4">
            <div className="absolute -left-3 -right-3 sm:-left-5.5 sm:-right-5.5 bg-linear-to-r from-green-600 via-green-400 to-green-600 text-white font-bold sm:text-xl text-xs py-1.5 text-center shadow-lg rounded-t-sm sm:rounded-t-[7px]">
              ₹ {home.price} / Month
              {/* Left Fold */}
              <div className="absolute -bottom-1 sm:-bottom-1.5 left-0 w-1 h-2 bg-green-600 "></div>
              <div className="absolute -bottom-1.5 sm:-bottom-2.5 left-0 w-1 sm:w-1.5 h-1.5 sm:h-2.5 bg-green-800 rounded-s-full"></div>
              {/* Right Fold */}
              <div className="absolute -bottom-1 sm:-bottom-1.5 right-0 w-1 h-2 bg-green-600 "></div>
              <div className="absolute -bottom-1.5 sm:-bottom-2.5 right-0 w-1 sm:w-1.5 h-1.5 sm:h-2.5 bg-green-800 rounded-e-full"></div>
            </div>
          </div>
          {/* ----------------------- */}

          {(!user || user.userType === "guest") &&
            (currentPage === "index" || currentPage === "Home") && (
              <Link
                to={`/homes/${home._id}`}
                className="flex justify-center bg-sky-500 text-white sm:py-2 py-1 px-4 rounded hover:bg-blue-600 transition duration-300 sm:text-base text-sm"
              >
                <span className="hidden sm:inline mr-1.25">House</span>Details
              </Link>
            )}

          {user && user.userType === "guest" && currentPage === "Home" && (
            <FavouriteButton
              home={home}
              onFavouriteChange={handleFavouriteChange}
            />
          )}

          {currentPage === "favourites" && (
            <div className="space-y-2">
              <button
                onClick={() => navigate(`/homes/${home._id}/book`)}
                className="w-full bg-green-500 text-white sm:py-2 py-1 px-4 rounded hover:bg-green-600 transition duration-300 sm:text-base text-sm cursor-pointer"
              >
                Book House
              </button>

              <button
                onClick={() => handleRemoveFavourite(home._id)}
                className="w-full bg-red-500 text-white rounded hover:bg-red-600 transition duration-300 sm:py-2 py-1 px-4 sm:text-base text-sm cursor-pointer"
              >
                Remove<span className="hidden sm:inline"> From Favourites</span>
              </button>
            </div>
          )}

          {currentPage === "host-homes" && (
            <div className="flex sm:space-x-2 space-x-1">
              <Link
                to={`/host/edit/${home._id}`}
                className="w-1/2 bg-blue-500 text-white sm:py-2 py-1 sm:px-4 px-2 rounded hover:bg-green-600 transition duration-300 text-center sm:text-base text-sm"
              >
                Edit
              </Link>

              <button
                onClick={() => handleDeleteHome(home._id)}
                className="w-1/2 bg-red-500 text-white rounded hover:bg-red-600 transition duration-300 sm:py-2 py-1 sm:px-4 px-2 sm:text-base text-sm cursor-pointer"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default HouseCard;
