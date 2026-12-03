import { Routes, Route } from "react-router-dom";
import Events from "./features/event/pages/Events";
import CreateEvent from "./features/event/pages/CreateEvent";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Events />} />
      <Route path="/events/new" element={<CreateEvent />} />
    </Routes>
  );
}

export default App;