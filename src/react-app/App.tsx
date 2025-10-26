import { BrowserRouter as Router, Routes, Route } from "react-router";
import Landing from "@/react-app/pages/Landing";
import Features from "@/react-app/pages/Features";
import Explore from "@/react-app/pages/Explore";
import TripPlanner from "@/react-app/pages/TripPlanner";
import Chat from "@/react-app/pages/Chat";
import TimeTravel from "@/react-app/pages/TimeTravel";
import TempleTour from "@/react-app/pages/TempleTour";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/features" element={<Features />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/trip-planner" element={<TripPlanner />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/time-travel" element={<TimeTravel />} />
        <Route path="/temple-tour" element={<TempleTour />} />
      </Routes>
    </Router>
  );
}
