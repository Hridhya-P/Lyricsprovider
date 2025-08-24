import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './RecentlyViewed.css';
import bgImage from '/assets/firstbg1.png'

function RecentlyViewed() {
  const [recentSongs, setRecentSongs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem('recentlyViewed');
    if (stored) {
      setRecentSongs(JSON.parse(stored));
    }
  }, []);

  return (
    <div className="recently-viewed-container" style={{ backgroundImage: `url(${bgImage})` }}>
      <h2>Recently Viewed</h2>
      <div className="song-grid">
        {recentSongs.map((song, index) => (
          <div
            key={index}
            className="song-card"
            onClick={() => navigate(`/lyrics/${encodeURIComponent(song.name)}`)}
          >
            <img src={song.image} alt={song.name} className="song-thumb" />
            <p className="song-name">{song.name}</p>
            <p className="song-movie">{song.movie}</p>
          </div>
        ))}
        {recentSongs.length === 0 && <p>No recently viewed songs found.</p>}
      </div>
    </div>
  );
}

export default RecentlyViewed;
