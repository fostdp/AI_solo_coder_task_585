import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { GamePage } from "./pages/GamePage";
import { CompletePage } from "./pages/CompletePage";
import { CommunityPage } from "./pages/CommunityPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/game" element={<GamePage />} />
        <Route path="/complete" element={<CompletePage />} />
        <Route path="/community" element={<CommunityPage />} />
      </Routes>
    </Router>
  );
}
