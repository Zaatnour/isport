import Login from "./features/auth/pages/Login";

function App() {
  return <Login onSuccess={(data) => console.log("Connecté", data)} />;
}

export default App;