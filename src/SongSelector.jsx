
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import bgImage from '/assets/firstbg1.png';

function SongSelector() {
  const [songs, setSongs] = useState([]);
  const [selectedSong, setSelectedSong] = useState('');
  const [selectedMovie,setSelectedMovie]=useState('')
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [error,setError]=useState('');
  const [showForm,setShowForm]=useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSongs = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/songs');
        if (!res.ok) throw new Error('Failed to fetch songs');
        const data = await res.json();
        setSongs(data);
      } catch (err) {
        console.error('Error fetching songs:', err);
      }
    };

    fetchSongs();
  }, []);

  const handlesongChange = (e) => {
    const songName = e.target.value;
    setSelectedSong(songName);
    const matchedSongs = songs.filter((song) =>
      song.name.toLowerCase().trim()===songName.toLowerCase().trim()
    );
    if(matchedSongs.length>0){
      setFilteredMovies([matchedSongs[0].movie]);
    }else{
      setFilteredMovies([]);
    }
  };

  const handlemovieChange = (e) => {
     setSelectedMovie(e.target.value);
  };

  const handleSelect = () => {
    console.log('Songs array:', songs);

    const match=songs.find((song)=>
        song?.name?.toLowerCase().trim()===selectedSong.toLowerCase().trim()&&
        song?.movie?.toLowerCase().trim()===selectedMovie.toLowerCase().trim());
    if(match){
    setError('')
    navigate(`/lyrics/${encodeURIComponent(match.name)}`);
  }else{
    setError('No matching song and movie pair found.Please try again');
  }
};

const handleSubmit = async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);

  const lyricsFile = formData.get('lyricsFile');
  const text = await lyricsFile.text();
  const lyricsArray = text
    .split('\n')
    .filter(Boolean)
    .map((line, index) => ({
      time: index * 3,
      line: line.trim()
    }));

 const newSong = {
    name: formData.get('name'),
    movie: formData.get('movie'),
    artists: formData.get('artists'),
    lyricist: formData.get('lyricist'),
    musicDirector: formData.get('musicDirector'),
    backgroundImage: formData.get('backgroundImage'),
    audio: formData.get('audio'),
    lyrics: lyricsArray,
    contributorEmail: formData.get('contributorEmail') 
  };

  try {
    const res = await fetch('http://localhost:5000/api/songs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newSong)
    });

    if (res.ok) {
      alert('Song added successfully!');
      setShowForm(false);
    } else {
      alert('Failed to add song');
    }
  } catch (err) {
    console.error(err);
    alert('Error occurred');
  }
};

  
  return (
    <>
      <div className="song-selector-page" style={{ backgroundImage: `url(${bgImage})` }}>
        <h1 className="lyrpage-heading">Lyrics Finder</h1>
         <div className="flip-container">
          <div className={`flipper ${showForm? 'flip' : ''}`}>
           <div className="front">
              <label htmlFor="song">Song Name:</label>
              <input type="text" id="song" placeholder="Search for a song..." value={selectedSong} onChange={handlesongChange}
                  className="song-input" list="song-list"/>
              <datalist id="song-list">
                  {songs.map((song, index) => (
                  <option key={index} value={song.name} />
                ))}
              </datalist>
              <label htmlFor="movie">Movie Name:</label>
              <input type="text" id="movie" placeholder="Enter the movie..." value={selectedMovie}
                  onChange={handlemovieChange} className="song-input" list="movie-list"/>
              <datalist id="movie-list">
                  {filteredMovies.map((movie, index) => (
                  <option key={index} value={movie} />
                ))}
              </datalist>
               <button onClick={handleSelect} className="select-button" disabled={!selectedSong||!selectedMovie}>Get Lyrics</button>
               <button onClick={()=>{  setShowForm(true);}} className='contribute-button'>Contribute</button>
               {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}
            </div>

             <div className='back'>
  <form onSubmit={handleSubmit} className='contribute-form glass-form'>
    <h2 className='conform-title'>🎤 Contribute Lyrics</h2>
    <table className="form-table">
      <tbody>
        <tr>
          <td><label htmlFor="name">🎵 Song Name:</label></td>
          <td><input type="text" name="name" required placeholder='Enter song name..'/></td>
        </tr>
        <tr>
          <td><label htmlFor="movie">🎬 Movie Name:</label></td>
          <td><input type="text" name="movie" placeholder='Enter movie name..' required /></td>
        </tr>
        <tr>
          <td><label htmlFor="artists">🎤 Artists:</label></td>
          <td><input type="text" name="artists" placeholder='Enter artists name..' required /></td>
        </tr>
        <tr>
          <td><label htmlFor="lyricist">✍️ Lyricist:</label></td>
          <td><input type="text" name="lyricist" placeholder='Enter the lyricists name..' required /></td>
        </tr>
        <tr>
          <td><label htmlFor="musicDirector">🎼 Music Director:</label></td>
          <td><input type="text" name="musicDirector" placeholder='Enter music director name..' required /></td>
        </tr>
        <tr>
          <td><label htmlFor="email">📧 Your Email:</label></td>
          <td><input type="email" name="contributorEmail" placeholder="Your email" required /></td>
        </tr>
        <tr>
          <td><label htmlFor="backgroundImage">🖼️ Song Poster:</label></td>
          <td><input type="text" name="backgroundImage" placeholder='Movie poster(url)' /></td>
        </tr>
        <tr>
          <td><label htmlFor="audio">🔊 Audio URL:</label></td>
          <td><input type="text" name="audio" placeholder='Song audio(url)' /></td>
        </tr>
        <tr>
          <td><label htmlFor="lyricsFile">📝 Lyrics (.txt):</label></td>
          <td><input type="file" name="lyricsFile" accept=".txt" required /></td>
        </tr>
      </tbody>
    </table>
    <div className="form-buttons">
      <button type="submit" className="submit-btn">➕ Add Song</button>
      <button type="button" className="cancel-btn" onClick={() => setShowForm(false)}>❌ Cancel</button>
    </div>
  </form>
</div>


          </div>
        </div>
      </div>
    </>
  );
}

export default SongSelector;
