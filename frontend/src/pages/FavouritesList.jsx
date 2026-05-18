import { useState, useEffect, useContext } from "react";
import axios from "axios";
import Nav from "../components/Nav";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import HouseCard from "../components/HouseCard";
import { toast } from "react-toastify";
import Loading from "../components/Loading";
import { AuthContext } from "../context/AuthContext";

const FavouritesList = () => {
  const [favourites, setFavourites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const navigate = useNavigate();

  const { getCurrentUser, user } = useContext(AuthContext);

  // useEffect(() => {}, []);

  const userFavourites = user.favourites;

  useEffect(() => {
    fetchFavourites();
    getCurrentUser();

    // console.log("Favourites");
  }, [refreshKey]);

  const fetchFavourites = async () => {
    try {
      const response = await axios.get("/api/store/favourites", {
        withCredentials: true,
      });
      setFavourites(response.data.favouriteHomes || []);
    } catch (err) {
      console.error("Error fetching favourites:", err);
      if (err.response?.status === 401) {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavourite = async (homeId) => {
    try {
      const response = await axios.post(
        `/api/store/favourites/delete/${homeId}`,
        {},
        { withCredentials: true },
      );
      setRefreshKey((prev) => prev + 1);

      toast.info(response.data.message);
    } catch (err) {
      console.error("Error removing from favourites:", err);
    }
  };

  return (
    <>
      {/* <Nav currentPage="favourites" />
      <Sidebar currentPage="favourites" /> */}

      <main className="container mx-auto w-11/12 bg-white shadow-lg rounded-lg sm:p-6 p-2.5 m-10 sm:mt-10 mt-6">
        <h2 className="sm:text-4xl text-2xl text-sky-400 font-bold text-center sm:mb-6 mb-4 animate__animated animate__flipInX">
          Here are Your Favourites
        </h2>

        {loading ? (
          <Loading text="Loading Favourite Homes..." />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-6 gap-4 sm:mt-8 mt-4">
            {favourites.length > 0 ? (
              favourites.map((home) => (
                <HouseCard
                  key={home._id}
                  home={home}
                  currentPage="favourites"
                  handleRemoveFavourite={handleRemoveFavourite}
                  userFavourites={userFavourites}
                ></HouseCard>
              ))
            ) : (
              // <p className="text-center mb-3 sm:text-xl text-gray-600 col-span-full">
              //   No Favourite Homes yet !!!
              // </p>

              <div className="col-span-full flex flex-col gap-5 sm:gap-7 sm:text-xl text-lg mb-4 sm:mb-0">
                <p className="text-center text-gray-600 animate__animated animate__headShake animate__delay-1s">
                  No Favourite Homes yet !!!
                </p>
                <Link
                  to="/homes"
                  className="min-w-fit w-3/6 flex justify-center mx-auto bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-50 sm:text-lg text-base"
                >
                  Go to Homes List
                </Link>
              </div>
            )}
          </div>
        )}
      </main>
    </>
  );
};

export default FavouritesList;
