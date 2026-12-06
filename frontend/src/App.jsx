import { useState } from "react";
import Login from "./features/auth/pages/Login";
import Profile from "./features/profile/pages/Profile";

function App() {
  const [connected, setConnected] = useState(!!localStorage.getItem("token"));
  return connected ? <Profile /> : <Login onSuccess={() => setConnected(true)} />;
}

export default App;