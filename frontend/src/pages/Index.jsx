import { useState, useEffect, useContext } from "react";
import axios from "axios";
import Nav from "../components/Nav";
import { AuthContext } from "../context/AuthContext";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import HouseCard from "../components/HouseCard";
import SearchByLocation from "../components/SearchByLocation";
import Loading from "../components/Loading";

const Index = () => {
  const [homes, setHomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, isLoggedIn, getCurrentUser } = useContext(AuthContext);

  // const [location, setLocation] = useState("");

  if (isLoggedIn) {
    localStorage.setItem("name", user.firstName);

    var userName = localStorage.getItem("name");
    var userFavourites = user.favourites;
  }

  useEffect(() => {
    fetchHomes();
    getCurrentUser();

    // console.log("Index");
  }, []);

  const fetchHomes = async () => {
    try {
      const response = await axios.get("/api/store/", {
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
      {/* <Nav currentPage="index" />
      <Sidebar currentPage="index" /> */}

      <main className="container mx-auto w-11/12 bg-white shadow-lg rounded-lg sm:p-6 p-2.5 m-10 sm:mt-10 mt-6">
        <h2 className="sm:text-4xl text-2xl text-sky-400 font-bold text-center sm:mb-6 mb-4 capitalize animate__animated animate__fadeInDown">
          Welcome to StayEase {isLoggedIn ? userName : ""}
        </h2>

        {loading ? (
          <Loading text="Loading Homes..." />
        ) : (
          <>
            {/* <SearchByLocationanimate__flipInX
              location={location}
              setLocation={setLocation}
              homes={homes}
              setHomes={setHomes}
              setLoading={setLoading}
            ></SearchByLocation> */}
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-6 gap-4 sm:mt-8 mt-4">
              {homes.length > 0 ? (
                homes.map((home) => (
                  <HouseCard
                    key={home._id}
                    home={home}
                    user={user}
                    currentPage="index"
                    userFavourites={userFavourites}
                  ></HouseCard>
                ))
              ) : (
                <p className="text-center text-md sm:text-xl font-mono text-sky-600 col-span-full">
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

export default Index;
