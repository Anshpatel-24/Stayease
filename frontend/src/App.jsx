import { useContext } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthContext } from "./context/AuthContext";
import { ToastContainer } from "react-toastify";

// Pages
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import HomesList from "./pages/HomesList";
import HomeDetail from "./pages/HomeDetail";
import FavouritesList from "./pages/FavouritesList";
import Bookings from "./pages/Bookings";
import EditHome from "./pages/EditHome";
import HostHomeList from "./pages/HostHomeList";
import HostBookings from "./pages/HostBookings";
import HomeBooking from "./pages/HomeBooking";
import NotFound from "./pages/NotFound";

// Components
import Sidebar from "./components/Sidebar";
import Nav from "./components/Nav";
import Loading from "./components/Loading";
import ScrollToTopButton from "./components/ScrollToTopButton";

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isLoggedIn, loading } = useContext(AuthContext);

  if (loading) {
    return <Loading text="Loading..." />;
  }

  return isLoggedIn ? children : <Navigate to="/login" replace />;
};

// Guest Only Route Component
const GuestRoute = ({ children }) => {
  const { isLoggedIn, loading } = useContext(AuthContext);

  if (loading) {
    return <Loading text="Loading..." />;
  }

  return !isLoggedIn ? children : <Navigate to="/" replace />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route
        path="/login"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <GuestRoute>
            <Signup />
          </GuestRoute>
        }
      />
      <Route
        path="/homes"
        element={
          <ProtectedRoute>
            <HomesList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/homes/:homeId"
        element={
          // <ProtectedRoute>
          <HomeDetail />
          // </ProtectedRoute>
        }
      />
      <Route
        path="/favourites"
        element={
          <ProtectedRoute>
            <FavouritesList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/bookings"
        element={
          <ProtectedRoute>
            <Bookings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/host/add-home"
        element={
          <ProtectedRoute>
            <EditHome />
          </ProtectedRoute>
        }
      />
      <Route
        path="/host/edit/:homeId"
        element={
          <ProtectedRoute>
            <EditHome />
          </ProtectedRoute>
        }
      />
      <Route
        path="/host/list"
        element={
          <ProtectedRoute>
            <HostHomeList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/homes/:homeId/book"
        element={
          <ProtectedRoute>
            <HomeBooking />
          </ProtectedRoute>
        }
      />
      <Route
        path="/host/bookings"
        element={
          <ProtectedRoute>
            <HostBookings />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  const location = useLocation();
  // console.log("Locatio : ", location.pathname);

  return (
    <>
      <ToastContainer />

      {/* {console.log(
        location.pathname.includes("/host/edit/") ||
          location.pathname == "/host/add-home",
      )} */}

      {!(
        location.pathname.includes("/host/edit/") ||
        location.pathname == "/host/add-home"
      ) && (
        <>
          <Nav />
          <Sidebar currentPage={location.pathname} />
        </>
      )}

      <AppRoutes />

      <ScrollToTopButton></ScrollToTopButton>
    </>
  );
}

export default App;
