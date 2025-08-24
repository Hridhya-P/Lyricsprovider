import React, { useEffect, useState } from 'react';
import './Contribution.css'
import bgImage from '/assets/firstbg1.png'

function YourContributions() {
  const [songs, setSongs] = useState([]);
  const currentUser = localStorage.getItem('contributorEmail'); 

  useEffect(() => {
  let isMounted = true;

  fetch('http://localhost:5000/api/songs')
    .then((res) => res.json())
    .then((data) => {
      if (!isMounted) return;

      const currentUser = localStorage.getItem('contributorEmail');
      const filtered = currentUser
        ? data.filter(song => song.contributorEmail === currentUser)
        : data;

      setSongs(filtered);
    })
    .catch((err) => console.error('Fetch error:', err));

  return () => {
    isMounted = false;
  };
}, []);


  return (
    <div className="your-contributions-page" style={{ backgroundImage: `url(${bgImage})`,backgroundSize: 'cover',backgroundPosition: 'center',backgroundRepeat: 'no-repeat',transition: 'background-image 0.5s ease-in-out',}}>
      <h2 className="section-heading">Your Contributions</h2>
      <div className="songs-grid">
        {songs.map((song, idx) => (
          <div className="song-card" key={idx}>
            <img src={song.image ? song.image : '/assets/placeholder.jpg'} onError={(e) => {if (!e.target.src.includes('placeholder.jpg')) {e.target.onerror = null;
              e.target.src = '/assets/placeholder.jpg';}}}className="song-thumb" alt={song.name}/>
            <div className="song-meta">
              <h4>{song.name}</h4>
              <p>{song.movie}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default YourContributions;

