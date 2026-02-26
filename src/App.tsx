import { BrowserRouter, Routes, Route } from 'react-router';
import Layout from './components/Layout';
import Home from './pages/Home';
import Stories from './pages/Stories';
import SpeakOut from './pages/SpeakOut';
import CleanUpGame from './pages/CleanUpGame';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/stories" element={<Stories />} />
          <Route path="/speak" element={<SpeakOut />} />
          <Route path="/game" element={<CleanUpGame />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
