import React,{useState} from 'react';
import Header from './Header';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import SongSelector from './SongSelector';
import LyricsPage from './LyricsPage';
import AvailableLyrics from './AvailableLyrics';
import YourContributions from './YourContributions';
import RecentlyViewed from './RecentlyViewed';
function App() {
  return (
    <>
    
    <div className="App">
    <Router>
      <Header />
      <Routes>
        <Route path="/" element={<SongSelector />} />
        <Route path="/lyrics/:name" element={<LyricsPage />} />
        <Route path="/available" element={<AvailableLyrics />} />
        <Route path="/contributions" element={<YourContributions />} />
        <Route path="/recent" element={<RecentlyViewed />} />
      </Routes>
    </Router>
    </div>
    </>
  )
}

export default App
