import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Availablelyrics.css';
import bgImage from '/assets/firstbg1.png';

function AvailableLyrics() {
  const [songs, setSongs] = useState([]);
  const [viewAll, setViewAll] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
  let isMounted = true;

  fetch('http://localhost:5000/api/songs')
    .then((res) => res.json())
    .then((data) => {
      if (isMounted) {
        setSongs(data);
      }
    })
    .catch((err) => console.error('Fetch error:', err));

  return () => {
    isMounted = false;
  };
}, []);


  const visibleSongs = viewAll ? songs : songs.slice(0, 6);

  return (
    <div className="available-lyrics-page" style={{ backgroundImage: `url(${bgImage})`,backgroundSize: 'cover',backgroundPosition: 'center',backgroundRepeat: 'no-repeat',transition: 'background-image 0.5s ease-in-out',}}>
      <h2 className="availsection-heading">Available Lyrics</h2>
      <div className="availsongs-grid">
        {visibleSongs.map((song, idx) => (
          <div className="availsong-card" key={idx} onClick={() => navigate(`/lyrics/${encodeURIComponent(song.name)}`)}>
            <img src={song.image ? song.image : '/assets/placeholder.jpg'} onError={(e) => {if (!e.target.src.includes('placeholder.jpg')) {
              e.target.onerror = null; e.target.src = '/assets/placeholder.jpg';}}}
              className="availsong-thumb" alt={song.name}/>
            <div className="availsong-meta">
              <h4>{song.name}</h4>
              <p>{song.movie}</p>
            </div>
          </div>
        ))}
      </div>
      {!viewAll && (
        <div className="view-all-wrapper">
          <button className="view-all-btn" onClick={() => setViewAll(true)}>View All ➤</button>
        </div>
      )}
    </div>
  );
}

export default AvailableLyrics;
