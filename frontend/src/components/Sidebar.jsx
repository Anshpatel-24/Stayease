import { useContext } from "react";
import { ImCancelCircle } from "react-icons/im";
import { SidebarContext } from "../context/SidebarContext";
import { AuthContext } from "../context/AuthContext";
import { Link, NavLink, useNavigate } from "react-router-dom";

import { MdOutlineRealEstateAgent } from "react-icons/md";

const Sidebar = ({ currentPage, setFormData, setPhotoItems, isEditing }) => {
  const { openSidebar, setOpenSidebar } = useContext(SidebarContext);
  const { isLoggedIn, user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const isGuest = user?.userType === "guest";
  const isHost = user?.userType === "host";

  const handleLogout = async () => {
    const result = await logout();
    if (result.success) {
      navigate("/login");
      setOpenSidebar("translate-x-full ");
    }
  };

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

    setOpenSidebar("translate-x-full ");
  };

  return (
    <>
      <aside className="md:hidden">
        <div
          className={`fixed top-0 z-20 transition duration-500 ${openSidebar === "translate-x-0" && "h-full w-full cursor-pointer bg-blue-900 opacity-50"}`}
          onClick={() => setOpenSidebar("translate-x-full ")}
        ></div>

        <div
          className={`fixed z-20 top-0 right-0 bg-sky-400 h-screen text-white w-56 transform transition-transform duration-500 ease-in-out ${openSidebar}`}
        >
          <ul className="flex flex-col w-full p-4 gap-5">
            <div className="flex gap-3 justify-between  items-center">
              <li className="mt-4">
                <Link
                  to="/"
                  className="py-2 px-3 rounded-md transition duration-300 font-bold text-white hover:bg-sky-200 hover:text-sky-500 flex gap-2 items-center"
                  onClick={() => setOpenSidebar("translate-x-full ")}
                >
                  <img src="/F_image.png" className="size-7.5" /> StayEase
                </Link>
              </li>

              <ImCancelCircle
                className="text-2xl cursor-pointer mt-4"
                onClick={() => setOpenSidebar("translate-x-full ")}
              />
            </div>
            <hr className="h-1 bg-blue-600" />

            {/* {console.log(currentPage.includes("/homes"))} */}
            {isLoggedIn && isGuest && (
              <>
                <li
                  className={`${currentPage.includes("/homes") ? "self-center" : "hover:translate-x-4"}  transition duration-500`}
                >
                  <NavLink
                    to="/homes"
                    className={({ isActive }) =>
                      `py-2 rounded-md transition duration-500 font-semibold ${
                        isActive
                          ? "bg-sky-200 text-sky-500 px-12"
                          : "text-white hover:bg-sky-300 px-4"
                      }`
                    }
                    onClick={() => setOpenSidebar("translate-x-full ")}
                  >
                    Homes
                  </NavLink>
                </li>
                <hr className="w-10/12 self-center h-0.5 bg-white" />

                <li
                  className={`${currentPage === "/favourites" ? "self-center" : "hover:translate-x-4"}  transition duration-500`}
                >
                  <NavLink
                    to="/favourites"
                    className={({ isActive }) =>
                      `py-2 rounded-md transition duration-500 font-semibold ${
                        isActive
                          ? "bg-sky-200 text-sky-500 px-9"
                          : "text-white hover:bg-sky-300 px-4"
                      }`
                    }
                    onClick={() => setOpenSidebar("translate-x-full ")}
                  >
                    Favourites
                  </NavLink>
                </li>
                <hr className="w-10/12 self-center h-0.5 bg-white" />

                <li
                  className={`${currentPage === "/bookings" ? "self-center" : "hover:translate-x-4"}  transition duration-500`}
                >
                  <NavLink
                    to="/bookings"
                    className={({ isActive }) =>
                      `py-2 rounded-md transition duration-500 font-semibold ${
                        isActive
                          ? "bg-sky-200 text-sky-500 px-10"
                          : "text-white hover:bg-sky-300 px-4"
                      }`
                    }
                    onClick={() => setOpenSidebar("translate-x-full ")}
                  >
                    Bookings
                  </NavLink>
                </li>
                <hr
                  style={{ height: "2.5px" }}
                  className="w-10/12 self-center bg-white"
                />
              </>
            )}

            {isLoggedIn && isHost && (
              <>
                <li
                  className={`${currentPage === "/host/list" ? "self-center" : "hover:translate-x-4"}  transition duration-500`}
                >
                  <NavLink
                    to="/host/list"
                    className={({ isActive }) =>
                      `py-2 rounded-md transition duration-500 font-semibold ${
                        isActive
                          ? "bg-sky-200 text-sky-500 px-8"
                          : "text-white hover:bg-sky-300 px-4"
                      }`
                    }
                    onClick={() => setOpenSidebar("translate-x-full ")}
                  >
                    Host Homes
                  </NavLink>
                </li>
                <hr className="w-10/12 self-center h-0.5 bg-white" />

                <li
                  className={`${currentPage === "/host/bookings" ? "self-center" : "hover:translate-x-4"}  transition duration-500`}
                >
                  <NavLink
                    to="/host/bookings"
                    className={({ isActive }) =>
                      `py-2 rounded-md transition duration-500 font-semibold ${
                        isActive
                          ? "bg-sky-200 text-sky-500 px-8"
                          : "text-white hover:bg-sky-300 px-4"
                      }`
                    }
                    onClick={() => setOpenSidebar("translate-x-full ")}
                  >
                    Host Bookings
                  </NavLink>
                </li>
                <hr className="w-10/12 self-center h-0.5 bg-white" />

                <li
                  className={`${currentPage === "addHome" ? "self-center" : "hover:translate-x-4"}  transition duration-500`}
                >
                  <NavLink
                    to="/host/add-home"
                    className={({ isActive }) =>
                      `py-2 rounded-md transition duration-500 font-semibold ${
                        isActive
                          ? "bg-sky-200 text-sky-500 px-9"
                          : "text-white hover:bg-sky-300 px-4"
                      }`
                    }
                    onClick={addHouseBtnHandler}
                  >
                    Add House
                  </NavLink>
                </li>
                <hr className="w-10/12 self-center h-0.5 bg-white" />
              </>
            )}

            {!isLoggedIn ? (
              <div className="m-2 flex flex-col gap-3 text-center">
                <Link
                  to="/signup"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-5 rounded-lg border-2 border-blue-200 transition duration-300 ease-in-out transform hover:scale-105 active:scale-90"
                  onClick={() => setOpenSidebar("translate-x-full ")}
                >
                  <i className="fa-solid fa-user-plus mr-1"></i> Sign Up
                </Link>

                <Link
                  to="/login"
                  className="bg-white text-blue-600 hover:bg-blue-700 hover:text-white font-semibold py-2 px-6 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 active:scale-90 border-2 border-white"
                  onClick={() => setOpenSidebar("translate-x-full ")}
                >
                  Login
                </Link>
              </div>
            ) : (
              <button
                onClick={handleLogout}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold m-1 py-2 px-6 rounded-lg transition duration-300 ease-in-out transform hover:scale-110 active:scale-90 border-2 border-blue-200 w-36 self-center cursor-pointer"
              >
                <i className="fa-solid fa-arrow-right-from-bracket mr-2"></i>Log
                Out
              </button>
            )}
          </ul>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
