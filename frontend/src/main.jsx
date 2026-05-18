import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";

import { BrowserRouter as Router } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import SidebarContextProvider from "./context/SidebarContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Router>

      <AuthProvider>
        <SidebarContextProvider>

          <App /> 

        </SidebarContextProvider>
      </AuthProvider>
      
    </Router>
  </React.StrictMode>,
);
