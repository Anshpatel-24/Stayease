import { useState, useEffect, useContext } from "react";
import axios from "axios";
import Nav from "../components/Nav";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import HouseCard from "../components/HouseCard";
import SearchByLocation from "../components/SearchByLocation";
import SortFilter from "../components/SortFilter";
import Loading from "../components/Loading";
import { AuthContext } from "../context/AuthContext";

const HomesList = () => {
  const [homes, setHomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const { getCurrentUser, user } = useContext(AuthContext);

  // useEffect(() => {}, [refreshKey]);

  useEffect(() => {
    fetchHomes();
    getCurrentUser();

    // console.log("HomesList");
  }, [refreshKey]);

  const userFavourites = user.favourites;

  const fetchHomes = async () => {
    try {
      const response = await axios.get("/api/store/homes", {
        withCredentials: true,
      });
      setHomes(response.data.regesteredHomes || []);
    } catch (err) {
      console.error("Error fetching homes:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFavouriteChange = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <>
      {/* <Nav currentPage="Home" />
      <Sidebar currentPage="Home" /> */}

      <main className="container mx-auto w-11/12 bg-white shadow-lg rounded-lg sm:p-6 p-2.5 m-10 sm:mt-10 mt-6 md:w-[84%]">
        <h2 className="sm:text-4xl text-2xl text-sky-400 font-bold text-center sm:mb-8 mb-4 animate__animated animate__flipInX">
          Here are our Registered Homes
        </h2>

        {loading ? (
          <Loading text="Loading Homes..." />
        ) : (
          <>
            <div className="flex items-center gap-2 sm:gap-5">
              <SearchByLocation
                homes={homes}
                setHomes={setHomes}
                setLoading={setLoading}
              ></SearchByLocation>

              {/* <SortFilter
                setHomes={setHomes}
                setLoading={setLoading}
              ></SortFilter> */}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-6 gap-4 sm:mt-8 mt-4">
              {homes.length > 0 ? (
                homes.map((home) => (
                  <HouseCard
                    key={home._id}
                    home={home}
                    handleFavouriteChange={handleFavouriteChange}
                    currentPage="Home"
                    userFavourites={userFavourites}
                  ></HouseCard>
                ))
              ) : (
                <p className="text-center text-md sm:text-xl my-5 font-mono text-sky-600 col-span-full">
                  No Homes Available
                </p>
              )}
            </div>
          </>
        )}
      </main>
    </>
  );
};

export default HomesList;
