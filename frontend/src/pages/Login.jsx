import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import Nav from "../components/Nav";
import ErrorDisplay from "../components/ErrorDisplay";
import { toast } from "react-toastify";
import Sidebar from "../components/Sidebar";

import { PiEyeClosedDuotone, PiEyeDuotone } from "react-icons/pi";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors([]);

    const result = await login(email, password);

    if (result.success) {
      toast.success(result.message);
      navigate("/");
    } else {
      setErrors(result.errors || ["Login failed"]);
      // toast.error("Login Failed !!!");
      result.errors.forEach((err) => toast.error(err));
    }

    setLoading(false);
  };

  return (
    <>
      {/* <Nav currentPage="login" />
      <Sidebar currentPage="index" /> */}

      <main className="container max-w-2xl mx-auto px-4 py-8">
        <div className="bg-white p-8 shadow-lg rounded-2xl animate__animated animate__fadeIn">
          <h2 className="sm:text-4xl text-3xl text-blue-600 font-bold sm:mb-6 mb-4 pb-5 border-b border-blue-900 text-center sm:mt-8 mt-4">
            Welcome Back
          </h2>

          <form className="space-y-4 pb-3" onSubmit={handleSubmit}>
            <ErrorDisplay errors={errors} />

            <div className="mb-5">
              <label
                htmlFor="email"
                className="block font-medium text-gray-700 mb-1 sm:text-base text-sm"
              >
                Email Address
              </label>
              <div className="relative">
                <span
                  className={`${email ? "text-blue-500" : "text-gray-500"} absolute inset-y-0 left-0 flex items-center pl-3 sm:text-base text-sm`}
                >
                  <i className="fas fa-user"></i>
                </span>
                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Enter Your Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-blue-300 focus:ring-2 sm:text-base text-sm"
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="mb-6">
              <label
                htmlFor="password"
                className="block font-medium text-gray-700 mb-1 sm:text-base text-sm"
              >
                Password
              </label>
              <div className="relative flex">
                <span
                  className={`${password ? "text-blue-500" : "text-gray-500"} absolute inset-y-0 left-0 flex items-center pl-3 sm:text-base text-sm`}
                >
                  <i className="fas fa-lock"></i>
                </span>
                <input
                  id="password"
                  type={!showPassword ? "password" : "text"}
                  name="password"
                  placeholder="Enter Your Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-blue-300 focus:ring-2 sm:text-base text-sm"
                  required
                  autoComplete="current-password"
                />

                {!showPassword ? (
                  <PiEyeClosedDuotone
                    className="absolute right-3 h-full sm:text-xl text-lg text-blue-600 align-middle cursor-grabbing"
                    onClick={() => setShowPassword(true)}
                  />
                ) : (
                  <PiEyeDuotone
                    className="absolute right-3 h-full sm:text-xl text-lg text-blue-600 align-middle cursor-grab"
                    onClick={() => setShowPassword(false)}
                  />
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-5/6 md:w-3/6 flex justify-center mx-auto bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 active:scale-90 cursor-pointer disabled:opacity-50 sm:text-lg text-base"
            >
              <span>{loading ? "Signing In..." : "Sign In"}</span>
              <i style={{marginTop:"6px"}} className="fas fa-sign-in-alt ml-2"></i>
            </button>

            <p className="text-center mt-6 text-gray-600 sm:text-base text-sm">
              Don't have an account yet?{" "}
              <Link
                to="/signup"
                className="text-blue-600 hover:text-blue-800 font-semibold hover:underline"
              >
                Sign up
              </Link>
            </p>
          </form>
        </div>
      </main>
    </>
  );
};

export default Login;
