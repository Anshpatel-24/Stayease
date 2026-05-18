import { useContext } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { RiMenu3Fill } from "react-icons/ri";
import { SidebarContext } from "../context/SidebarContext";

import { MdOutlineRealEstateAgent } from "react-icons/md";

const Nav = ({ currentPage, setFormData, setPhotoItems, isEditing }) => {
  const { isLoggedIn, user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const { setOpenSidebar } = useContext(SidebarContext);

  const handleLogout = async () => {
    const result = await logout();
    if (result.success) {
      navigate("/login");
    }
  };

  const isGuest = user?.userType === "guest";
  const isHost = user?.userType === "host";

  const addHouseBtnHandler = () => {
    if (isEditing) {
      setFormData({
        houseName: "",
        price: "",
        location: "",
        district: "",
        state: "",
        location_Link: "",
        rating: "",
        description: "",
        photo: null,
      });

      setPhotoItems([]);
    }
  };

  return (
    <header className="sticky top-0 z-20 bg-blue-500 text-white md:p-3 p-2 shadow-md">
      <nav className="container mx-auto flex justify-between items-center">
        <ul className="flex flex-wrap gap-4 w-full md:w-auto justify-center md:justify-normal items-center">
          <li className="flex md:w-auto w-full justify-between">
            {/* <li> */}
            <NavLink
              to="/"
              className={({ isActive }) =>
                `py-2 px-4 rounded-md transition duration-300 font-semibold flex items-center gap-2 ${
                  isActive
                    ? "bg-blue-400"
                    : "text-blue-100 hover:bg-blue-400 hover:text-white"
                }`
              }
            >
              <img src="/F_image.png" className="sm:size-8 size-6" />
              {/* <MdOutlineRealEstateAgent className="sm:text-2xl text-xl" /> */}
              StayEase
            </NavLink>
            {/* </li> */}

            <p className="md:hidden self-center" style={{ fontSize: "25px" }}>
              <RiMenu3Fill
                className="cursor-pointer"
                onClick={() => setOpenSidebar("translate-x-0")}
              />
            </p>
          </li>

          {isLoggedIn && isGuest && (
            <>
              <li className="hidden md:inline">
                <NavLink
                  to="/homes"
                  className={({ isActive }) =>
                    `py-2 px-4 rounded-md transition duration-300 font-semibold block ${
                      isActive
                        ? "bg-blue-400"
                        : "text-blue-100 hover:bg-blue-400 hover:text-white"
                    }`
                  }
                >
                  Homes
                </NavLink>
              </li>
              <li className="hidden md:inline">
                <NavLink
                  to="/favourites"
                  className={({ isActive }) =>
                    `py-2 px-4 rounded-md transition duration-300 font-semibold block ${
                      isActive
                        ? "bg-blue-400"
                        : "text-blue-100 hover:bg-blue-400 hover:text-white"
                    }`
                  }
                >
                  Favourites
                </NavLink>
              </li>
              <li className="hidden md:inline">
                <NavLink
                  to="/bookings"
                  className={({ isActive }) =>
                    `py-2 px-4 rounded-md transition duration-300 font-semibold block ${
                      isActive
                        ? "bg-blue-400"
                        : "text-blue-100 hover:bg-blue-400 hover:text-white"
                    }`
                  }
                >
                  Bookings
                </NavLink>
              </li>
            </>
          )}

          {isLoggedIn && isHost && (
            <>
              <li className="hidden md:inline">
                <NavLink
                  to="/host/list"
                  className={({ isActive }) =>
                    `py-2 px-4 rounded-md transition duration-300 font-semibold block ${
                      isActive
                        ? "bg-blue-400"
                        : "text-blue-100 hover:bg-blue-400 hover:text-white"
                    }`
                  }
                >
                  Host Homes
                </NavLink>
              </li>

              <li className="hidden md:inline">
                <NavLink
                  to="/host/bookings"
                  className={({ isActive }) =>
                    `py-2 px-4 rounded-md transition duration-300 font-semibold block ${
                      isActive
                        ? "bg-blue-400"
                        : "text-blue-100 hover:bg-blue-400 hover:text-white"
                    }`
                  }
                >
                  House Bookings
                </NavLink>
              </li>

              <li className="hidden md:inline">
                <NavLink
                  to="/host/add-home"
                  className={({ isActive }) =>
                    `py-2 px-4 rounded-md transition duration-300 font-semibold block ${
                      isActive
                        ? "bg-blue-400"
                        : "text-blue-100 hover:bg-blue-400 hover:text-white"
                    }`
                  }
                  onClick={addHouseBtnHandler}
                >
                  Add House
                </NavLink>
              </li>
            </>
          )}
        </ul>

        {!isLoggedIn ? (
          <div className="flex gap-1 text-center">
            <Link
              to="/signup"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-5 rounded-lg border-2 border-blue-200 transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 hidden md:inline"
            >
              <i className="fa-solid fa-user-plus mr-1"></i> Sign Up
            </Link>

            <Link
              to="/login"
              className="bg-white text-blue-600 hover:bg-blue-700 hover:text-white font-semibold py-2 px-6 rounded-lg ml-2 transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 border-2 border-white hidden md:inline"
            >
              Login
            </Link>
          </div>
        ) : (
          <button
            onClick={handleLogout}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold m-1 py-2 px-6 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 border-2 border-blue-200 w-36 hidden md:inline cursor-pointer"
          >
            <i className="fa-solid fa-arrow-right-from-bracket mr-2"></i>Log Out
          </button>
        )}
      </nav>
    </header>
  );
};

export default Nav;
