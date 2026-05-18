import { useState, useEffect } from "react";
import axios from "axios";
import Nav from "../components/Nav";
import { Link, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import HouseCard from "../components/HouseCard";
import Loading from "../components/Loading";
import { toast } from "react-toastify";

const HostHomeList = () => {
  const [homes, setHomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const navigate = useNavigate();

  const userName = localStorage.getItem("name");

  useEffect(() => {
    fetchHostHomes();
  }, [refreshKey]);

  const fetchHostHomes = async () => {
    try {
      const response = await axios.get("/api/host/list", {
        withCredentials: true,
      });
      setHomes(response.data.regesteredHomes || []);
    } catch (err) {
      console.error("Error fetching host homes:", err);
      if (err.response?.status === 401) {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteHome = async (homeId) => {
    if (window.confirm("Are you sure you want to delete this home?")) {
      try {
        const response = await axios.delete(`/api/host/delete/${homeId}`, {
          withCredentials: true,
        });
        setRefreshKey((prev) => prev + 1);

        toast.info(response.data.message)
      } catch (err) {
        console.error("Error deleting home:", err);
        alert("Error deleting home");
      }
    }
  };

  return (
    <>
      {/* <Nav currentPage="host-homes" />
      <Sidebar currentPage="host-homes" /> */}

      <main className="container mx-auto w-11/12 bg-white shadow-lg rounded-lg sm:p-6 p-2.5 m-10 sm:mt-10 mt-6 ">
        <h2 className="sm:text-4xl text-2xl text-sky-400 font-bold text-center sm:mb-6 mb-4 animate__animated animate__flipInX">
          Hey <span className="capitalize">{userName}</span>! Here are your Registered Homes
        </h2>

        {loading ? (
          <Loading text="Loading Homes..." />
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-6 gap-4 sm:mt-8 mt-4">
            {homes.length > 0 ? (
              homes.map((home) => (
                <HouseCard
                  key={home._id}
                  home={home}
                  currentPage="host-homes"
                  handleDeleteHome={handleDeleteHome}
                ></HouseCard>
              ))
            ) : (
              <p className="text-center text-gray-600 col-span-full flex flex-col gap-3 sm:gap-7 sm:text-xl text-lg mb-4 sm:mb-0">
                No Homes listed yet.
                <Link
                  to="/host/add-home"
                  className="min-w-fit w-3/6 flex justify-center mx-auto bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-50 sm:text-lg text-base"
                >
                  Add Home
                </Link>
              </p>
            )}
          </div>
        )}
      </main>
    </>
  );
};

export default HostHomeList;
