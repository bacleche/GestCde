import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Riders from "./components/Riders";
import Commandes from "./components/Commandes";
import Profil from "./components/Profil";
import PrivateRoute from "./components/PrivateRoute";

function App() {
  return (
    <Router>
      <Routes>

        <Route path="/" element={<Login />} />

        <Route
          path="/main"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />

        <Route
          path="/riders"
          element={
            <PrivateRoute>
              <Riders />
            </PrivateRoute>
          }
        />

        <Route
          path="/commandes"
          element={
            <PrivateRoute>
              <Commandes />
            </PrivateRoute>
          }
        />

        <Route
          path="/profil"
          element={
            <PrivateRoute>
              <Profil />
            </PrivateRoute>
          }
        />

      </Routes>
    </Router>
  );
}

export default App;