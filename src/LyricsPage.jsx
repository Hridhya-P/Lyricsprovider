
import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import isPDF from 'jspdf';

function LyricsPage() {
  const { name } = useParams();
  const [showDownloadOptions,setShowDownloadOptions]=useState(false);
  const [songDetails, setSongDetails] = useState(null);
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef();
  const [backgroundImage, setBackgroundImage] = useState('');

  useEffect(() => {
    const fetchSong = async () => {
      try {
        console.log('Route param name:', name);

        const res = await fetch(`http://localhost:5000/api/songs/${encodeURIComponent(name)}`);
        if (!res.ok) throw new Error("Failed to fetch song");
        const data = await res.json();
        setSongDetails(data);
      } catch (err) {
        console.error("Error fetching song:", err);
      }
    };
    fetchSong();
  }, [name]);

  
  useEffect(() => {
    const interval = setInterval(() => {
      const currentTime = audioRef.current?.currentTime;
      if (!currentTime || !songDetails?.lyrics) return;

      const nextIndex = songDetails.lyrics.findIndex((line, index) => {
        const nextTime = songDetails.lyrics[index + 1]?.time || Infinity;
        return currentTime >= line.time && currentTime < nextTime;
      });

      if (nextIndex !== -1) {
        setCurrentLineIndex(nextIndex);
      }
    }, 200);

    return () => clearInterval(interval);
  }, [songDetails]);

  useEffect(() => {
  if (songDetails) {
    const viewed = JSON.parse(localStorage.getItem('recentlyViewed')) || [];

    const exists = viewed.find(s => s.name === songDetails.name);
    if (!exists) {
      viewed.unshift({
        name: songDetails.name,
        movie: songDetails.movie,
        image: songDetails.image,
      });

      if (viewed.length > 6) viewed.pop(); 

      localStorage.setItem('recentlyViewed', JSON.stringify(viewed));
    }
  }
}, [songDetails]);


  //pulse
useEffect(() => {
  if (!isPlaying || !audioRef.current) return;

  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const source = audioCtx.createMediaElementSource(audioRef.current);
  const analyser = audioCtx.createAnalyser();
  source.connect(analyser);
  analyser.connect(audioCtx.destination);

  analyser.fftSize = 256;
  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);
  const canvas = document.getElementById('waveformCanvas');
  const canvasCtx = canvas.getContext('2d');

  const draw = () => {
    requestAnimationFrame(draw);
    analyser.getByteFrequencyData(dataArray);
    canvasCtx.clearRect(0, 0, canvas.width, canvas.height);

    const barWidth = 4;
    const gap = 2;
    analyser.fftSize = 512;

    const barCount = Math.floor(canvas.width / (barWidth + gap));
    const barHeightMultiplier = (canvas.height / 2) / 256;
    const centerY = canvas.height / 2;

   
    const gradient = canvasCtx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#1db954'); 
    gradient.addColorStop(1, '#1e90ff'); 
    canvasCtx.fillStyle = gradient;

    for (let i = 0; i < barCount; i++) {
      const value = dataArray[i];
      const barHeight = value * barHeightMultiplier;
      const x = i * (barWidth + gap);
      const yTop = centerY - barHeight;
      const yBottom = centerY;

      const radius = 3;

      canvasCtx.beginPath();
      canvasCtx.moveTo(x, yTop + radius);
      canvasCtx.arcTo(x, yTop, x + barWidth, yTop, radius);
      canvasCtx.arcTo(x + barWidth, yTop, x + barWidth, yTop + radius, radius);
      canvasCtx.lineTo(x + barWidth, yTop + barHeight);
      canvasCtx.lineTo(x, yTop + barHeight);
      canvasCtx.closePath();
      canvasCtx.fill();

      canvasCtx.beginPath();
      canvasCtx.moveTo(x, yBottom + barHeight - radius);
      canvasCtx.arcTo(x, yBottom + barHeight, x + barWidth, yBottom + barHeight, radius);
      canvasCtx.arcTo(x + barWidth, yBottom + barHeight, x + barWidth, yBottom + barHeight - radius, radius);
      canvasCtx.lineTo(x + barWidth, yBottom);
      canvasCtx.lineTo(x, yBottom);
      canvasCtx.closePath();
      canvasCtx.fill();
    }
  };

  draw();

  return () => {
    audioCtx.close();
  };
}, [isPlaying]);

  const handlePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play();
      setIsPlaying(true);
      const bg = songDetails.backgroundImage || '/assets/defaultbg.jpg';
      setBackgroundImage(bg);
      }
  };

  const handleDownloadPDF = () => {
  const doc = new isPDF();
  doc.setFontSize(16);
  doc.text(`🎵 Song: ${songDetails.name}`, 10, 20);
  doc.text(`🎬 Movie: ${songDetails.movie}`, 10, 30);
  doc.text(`🎼 Music Director: ${songDetails.musicDirector}`, 10, 40);
  doc.text(`🖋️ Lyricist: ${songDetails.lyricist}`, 10, 50);
  doc.text(`🎤 Artists: ${songDetails.artists}`, 10, 60);
  const lyricsText = songDetails.lyrics.map(l => l.line).join('\n');
  if (songDetails.image) {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = songDetails.image;

    img.onload = function () {
      doc.addImage(img, 'JPEG', 10, 40, 50, 50);
      doc.text('🎼 Lyrics:', 10, 100);
      doc.setFontSize(12);
      doc.text(doc.splitTextToSize(lyricsText, 180), 10, 110);
      doc.save(`${songDetails.name}.pdf`);
    };
  } else {
    doc.text('🎼 Lyrics:', 10, 50);
    doc.setFontSize(12);
    doc.text(doc.splitTextToSize(lyricsText, 180), 10, 60);
    doc.save(`${songDetails.name}.pdf`);
  }
};

  const handleDownloadTXT = () => {
  const lyricsText = songDetails.lyrics.map(l => l.line).join('\n');
  const content = `
🎵 Song: ${songDetails.name}
🎬 Movie: ${songDetails.movie}
🎼 Music Director: ${songDetails.musicDirector}
🖋️ Lyricist: ${songDetails.lyricist}
🎤 Artists: ${songDetails.artists}
🎼 Lyrics:
${lyricsText}`;

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `${songDetails.name}.txt`;
  link.click();
  URL.revokeObjectURL(url);
};

  if (!songDetails) return <h2>Loading...</h2>;

  return (
    <div className="lyric-page" style={{backgroundImage: `url(${backgroundImage})`}}>
      <div className="song-info">
        <div className="image-container">
          <canvas id="waveformCanvas" className="waveform-canvas" width="600" height="100"></canvas> 
          <img src={songDetails.image} alt={songDetails.name} className="song-image" />
          <button className="play-button" onClick={handlePlayPause}>
            {isPlaying ? '⏸' : '▶'}
          </button>
      </div>
        <h1 className="song-title">{songDetails.name}</h1>
        <h2 className="song-movie"><strong>{songDetails.movie}</strong></h2>
        <p className="song-detail"><strong>Music Director:</strong> {songDetails.musicDirector}</p>
        <p className="song-detail"><strong>Lyricist:</strong> {songDetails.lyricist}</p>
        <p className="song-detail"><strong>Artists:</strong> {songDetails.artists}</p>
      </div>

      <div className="lyrics-container">
        <h3 className="lyrics-heading">Lyrics</h3>
        <div className="lyrics-text">
          {songDetails.lyrics.map((item, index) => (
            <p key={index} className={index === currentLineIndex ? 'active-line' : ''}>
              {item.line}
            </p>
          ))}
        </div>
        <button onClick={()=>setShowDownloadOptions(true)} className="download-button">Download Lyrics</button>
        {showDownloadOptions&&(
        <div className='download-options'>
          <button onClick={handleDownloadPDF}>Download PDF</button>
          <button onClick={handleDownloadTXT}>Download TXT</button>
        </div>)}
      </div>
      <audio ref={audioRef} src={songDetails.audio} /> 
    </div>
  );
}

export default LyricsPage;
