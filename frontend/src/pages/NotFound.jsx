import { Link } from "react-router-dom";
import Nav from "../components/Nav";
import Sidebar from "../components/Sidebar";

const NotFound = () => {
  return (
    <>
      {/* <Nav currentPage="404" />
      <Sidebar currentPage="404" /> */}

      <main className="container mx-auto bg-white shadow-lg rounded-lg p-8 mt-10 w-4/5">
        <h2 className="text-3xl sm:text-4xl text-sky-500 font-bold text-center mb-6">
          404 ERROR !!!
        </h2>
        <p className="text-center text-gray-600">Oops! Page NOT Found.</p>

        <Link
          to="/"
          className="min-w-32 w-2/5 flex justify-center mx-auto bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 cursor-pointer disabled:opacity-50 sm:text-lg text-base mt-10"
        >
          Go to Home
        </Link>
      </main>
    </>
  );
};

export default NotFound;
