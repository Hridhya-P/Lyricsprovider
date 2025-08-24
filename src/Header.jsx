import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Header.css';
import logo from '/assets/logo.png'; 

function Header() {
  const navigate = useNavigate();

  const handleRecentlyViewed = () => {
    navigate('/recent');
  };

  const handleAvailableLyrics = () => {
    navigate('/available');
  };

  const handleContributions = () => {
    navigate('/contributions');
  };

  const handleHome=()=>{
    navigate('/')
  }

  return (
    <header className="app-header">
      <div className="logo" onClick={() => navigate('/')}>
        <img src={logo} alt="Lyrics Logo" />
      </div>
      <nav className="nav-buttons">
        <button onClick={handleHome}>Home</button>
        <button onClick={handleRecentlyViewed}>🎧 Recently Viewed</button>
        <button onClick={handleAvailableLyrics}>🎼 Available Lyrics</button>
        <button onClick={handleContributions}>📝 Your Contributions</button>
      </nav>
    </header>
  );
}

export default Header;
