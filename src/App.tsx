import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Lobby from './pages/Lobby';
import Question from './pages/Question';
import Voting from './pages/Voting';
import Results from './pages/Results';
import FinalPodium from './pages/FinalPodium';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/lobby/:roomCode" element={<Lobby />} />
        <Route path="/question/:roomCode" element={<Question />} />
        <Route path="/voting/:roomCode" element={<Voting />} />
        <Route path="/results/:roomCode" element={<Results />} />
        <Route path="/podium/:roomCode" element={<FinalPodium />} />
      </Routes>
    </BrowserRouter>
  );
}
