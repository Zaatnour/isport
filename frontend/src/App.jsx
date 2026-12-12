import { useState } from "react";
import Login from "./features/auth/pages/Login";
import Profile from "./features/profile/pages/Profile";
import Home from "./features/home/pages/Home";
import About from "./features/home/pages/About";
import Navbar from "./shared/components/Navbar";

// Destinations qui existent déjà dans l'application. La page d'accueil peut demander
// "register", "events" ou "organiser" (voir features/home/homeRoutes.js) : tant que ces
// pages ne sont pas branchées ici, ces demandes sont simplement ignorées.
const KNOWN_VIEWS = ["home", "login", "profile", "about"];

function App() {
  const [connected, setConnected] = useState(!!localStorage.getItem("token"));
  const [view, setView] = useState("home");

  function handleNavigate(destination) {
    if (KNOWN_VIEWS.includes(destination)) setView(destination);
  }

  // La page d'accueil est publique (visiteurs et connectés) et possède son propre en-tête
  if (view === "home") {
    return <Home onNavigate={handleNavigate} />;
  }

  if (!connected) {
    return (
      <Login
        onSuccess={() => {
          setConnected(true);
          setView("home");
        }}
      />
    );
  }

  return (
    <>
      <Navbar onNavigate={setView} />
      {view === "profile" && <Profile />}
      {view === "about" && <About />}
    </>
  );
}

export default App;
