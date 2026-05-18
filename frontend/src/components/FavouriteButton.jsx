import axios from "axios";
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthContext } from "../context/AuthContext";

const FavouriteButton = ({ home, onFavouriteChange }) => {
  const navigate = useNavigate();

  const { isLoggedIn } = useContext(AuthContext);
  const { user } = useContext(AuthContext);

  const handleAddFavourite = async () => {
    if (!isLoggedIn) {
      navigate("/login");
    }

    if (user.userType === "host") {
      toast.warn("You are HOST. This Feature is Only for Guest User.");
      return;
    }

    try {
      const response = await axios.post(
        "/api/store/favourites",
        { homeId: home._id },
        { withCredentials: true },
      );

      if (onFavouriteChange) {
        onFavouriteChange();
      }

      navigate("/favourites");
      toast.success(response.data.message);
    } catch (err) {
      console.error("Error adding to favourites:", err);
      toast.error("NOT Authenticated !!! Please Login.");
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleAddFavourite();
      }}
    >
      <button
        type="submit"
        className="w-full bg-green-500 text-white sm:py-2 py-1 px-4 rounded hover:bg-green-600 transition duration-300 flex justify-center sm:text-base text-sm cursor-pointer"
      >
        Add <span className="hidden sm:inline px-1.25">to</span> Favourites {/* Add to Favourite */}
      </button>
      <input type="hidden" name="id" value={home._id} />
    </form>
  );
};

export default FavouriteButton;
