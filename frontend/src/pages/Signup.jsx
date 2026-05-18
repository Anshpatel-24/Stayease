import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import Nav from "../components/Nav";
import ErrorDisplay from "../components/ErrorDisplay";
import { toast } from "react-toastify";
import Sidebar from "../components/Sidebar";

import { MdAddCall } from "react-icons/md";

const Signup = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    userType: "",
    mobile: "",
    terms: false,
  });
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const { signup } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors([]);

    const result = await signup(formData);

    if (result.success) {
      toast.success(result.message);
      navigate("/login");
    } else {
      setErrors(result.errors || ["Signup failed"]);
      toast.info("Signup Failed !!");
    }

    setLoading(false);
  };

  return (
    <>
      {/* <Nav currentPage="signup" />
      <Sidebar currentPage="index" /> */}

      <main className="container max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white p-8 shadow-lg rounded-2xl animate__animated animate__fadeIn">
          <h2 className="sm:text-4xl text-2xl bg-linear-to-r from-blue-400 to-blue-800 bg-clip-text text-transparent font-bold sm:mb-6 mb-4 pb-5 border-b text-center">
            Create Your Account
          </h2>

          <form className="sm:space-y-6 space-y-4" onSubmit={handleSubmit}>
            <ErrorDisplay errors={errors} />

            <div className="grid md:grid-cols-2 gap-4">
              <div className="group">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  First Name
                </label>
                <div className="relative">
                  <span
                    className={`${formData.firstName ? "text-blue-500" : "text-gray-500"} absolute inset-y-0 left-0 flex items-center pl-3 sm:text-base text-sm`}
                  >
                    <i className="fas fa-user"></i>
                  </span>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="Ansh"
                    className="w-full pl-10 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-base text-sm capitalize"
                    required
                  />
                </div>
              </div>

              <div className="group">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Last Name
                </label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Patel"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-base text-sm capitalize"
                />
              </div>
            </div>

            <div className="group">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <span
                  className={`${formData.email ? "text-blue-500" : "text-gray-500"} absolute inset-y-0 left-0 flex items-center pl-3 sm:text-base text-sm`}
                >
                  <i className="fas fa-envelope"></i>
                </span>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your.email@example.com"
                  className="w-full pl-10 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-base text-sm"
                  required
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="group">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <span
                    className={`${formData.password ? "text-blue-500" : "text-gray-500"} absolute inset-y-0 left-0 flex items-center pl-3 sm:text-base text-sm`}
                  >
                    <i className="fas fa-lock"></i>
                  </span>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create Your Password"
                    className="w-full pl-10 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-base text-sm"
                    required
                  />
                </div>
              </div>

              <div className="group">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <span
                    className={`${formData.confirmPassword ? "text-blue-500" : "text-gray-500"} absolute inset-y-0 left-0 flex items-center pl-3 sm:text-base text-sm`}
                  >
                    <i className="fas fa-lock"></i>
                  </span>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm Your Password"
                    className="w-full pl-10 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-base text-sm"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="bg-blue-50 sm:p-4 p-3 rounded-lg">
              <p className="text-blue-800 font-semibold text-sm sm:text-base mb-3">
                I want to :
              </p>
              <div className="flex sm:space-x-6 space-x-3">
                <label className="relative flex items-center cursor-pointer group">
                  <input
                    type="radio"
                    name="userType"
                    value="guest"
                    onChange={handleChange}
                    className={`sm:size-5 size-4 border-2 border-blue-500 rounded-full flex items-center justify-center sm:mr-2 mr-1 group-hover:border-blue-600 cursor-pointer ${formData.userType === "guest" ? "appearance-auto  accent-blue-500" : "appearance-none"}`}
                    required
                  />

                  <span
                    style={{ marginBottom: "1px" }}
                    className="text-blue-700 group-hover:text-blue-800 sm:text-base text-xs sm:font-normal font-medium"
                  >
                    Book Stays
                  </span>
                </label>

                <label className="relative flex items-center cursor-pointer group">
                  <input
                    type="radio"
                    name="userType"
                    value="host"
                    onChange={handleChange}
                    className={`sm:size-5 size-4 border-2 border-blue-500 rounded-full flex items-center justify-center sm:mr-2 mr-1 group-hover:border-blue-600 cursor-pointer ${formData.userType === "host" ? "appearance-auto accent-blue-500" : "appearance-none"}`}
                    required
                  />

                  <span
                    style={{ marginBottom: "1px" }}
                    className="text-blue-700 group-hover:text-blue-800 sm:text-base text-xs sm:font-normal font-medium"
                  >
                    Host My Property
                  </span>
                </label>
              </div>
            </div>

            {formData.userType === "host" && (
              <div className="group">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mobile Number
                </label>
                <div className="relative">
                  <span
                    className={`${formData.mobile ? "text-blue-500" : "text-gray-500"} absolute inset-y-0 left-0 flex items-center pl-3 sm:text-base text-sm`}
                  >
                    <MdAddCall />
                  </span>
                  <input
                    type="tel"
                    name="mobile"
                    value={formData.mobile}
                    onChange={handleChange}
                    placeholder="9999999999"
                    className="w-full pl-10 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 sm:text-base text-sm"
                    required
                  />
                </div>
              </div>
            )}

            <div className="flex items-center">
              <label className="flex items-center cursor-pointer group">
                <input
                  type="checkbox"
                  name="terms"
                  checked={formData.terms}
                  onChange={handleChange}
                  style={{ accentColor: "#2196F3" }}
                  className="size-4 mr-2 cursor-pointer"
                  required
                />

                <span className="text-gray-600 sm:text-base text-sm">
                  I agree to the{" "}
                  <span className="text-blue-600">Terms & Conditions</span>
                </span>
              </label>
            </div>

            <div className="flex justify-center pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full md:w-64 bg-linear-to-r from-blue-500 to-blue-800 text-white font-semibold sm:py-3 py-2 sm:px-6 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 active:scale-90 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-opacity-50 disabled:opacity-50 sm:text-base text-sm cursor-pointer"
              >
                {loading ? "Registering..." : "Register"}{" "}
                <i className="fa-solid fa-arrow-right ml-1"></i>
              </button>
            </div>

            <p className="text-center text-gray-600 mt-4 sm:text-base text-sm">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-blue-600 hover:text-blue-800 font-semibold hover:underline"
              >
                Log in
              </Link>
            </p>
          </form>
        </div>
      </main>
    </>
  );
};

export default Signup;
