

import React, { useState } from 'react';
import { FaFileAlt } from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import '../App.css';

function ChooseVoice({ onBack }) {
  const location = useLocation();
  const navigate = useNavigate();

  const translatedText = location.state?.translatedText || '';
  const selectedLang = location.state?.selectedLang || '';

  const [selectedScript, setSelectedScript] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  const scripts = [
    { title: 'Professional Voice', desc: 'ವೃತ್ತಿಪರ ಧ್ವನಿ - ವ್ಯವಹಾರ ವಿಷಯಕ್ಕಾಗು' },
    { title: 'Casual Voice', desc: 'ಸ್ನೇಹಪೂರಕ ಧ್ವನಿ - ಸಾಮಾನ್ಯ ಪ್ರಯೋಜನೆಗಾಗಿ' },
    { title: 'Educational Voice', desc: 'ಶೈಕ್ಷಣಿಕ ಧ್ವನಿ - ಶಾಲೆಯ ವಿಷಯಕ್ಕಾಗು' },
  ];

  const langCodes = {
    Hindi: 'hi',
    Tamil: 'ta',
    Telugu: 'te',
    Bengali: 'bn',
    Marathi: 'mr',
    Gujarati: 'gu',
    Kannada: 'kn',
    Malayalam: 'ml',
  };




const handleGenerateVoice = async () => {
  if (!selectedScript) return;
  setLoading(true);
  try {
    const formData = new FormData();
    formData.append('text', translatedText);
    formData.append('lang_code', langCodes[selectedLang]);

    // Call /tts endpoint
    const res = await fetch('http://127.0.0.1:8000/tts', {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) throw new Error('TTS request failed');

    // Convert response to Blob (since backend returns MP3 directly)
    const blob = await res.blob();
    const audioUrl = URL.createObjectURL(blob);

    setAudioUrl(audioUrl);
  } catch (err) {
    console.error(err);
    alert('Error generating voice');
  } finally {
    setLoading(false);
  }
};

  const handleNext = () => {
    navigate('/preview', { 
      state: { 
        audioUrl, 
        selectedLang, 
        selectedScript 
      } 
    });
  };

  return (
    <div className="container">
      <header>
        <h2><span className="globe-icon">🌐</span> Video Dubbing Studio</h2>
        <span className="step-info">Step 3 of 4</span>
      </header>

      <div className="steps">
        <div className="step completed">1</div>
        <div className="step completed">2</div>
        <div className="step active">3</div>
        <div className="step">4</div>
      </div>

      <h1>Choose Voice Script</h1>
      <p className="subtitle">Select the voice style for {selectedLang} dubbing</p>

      <div className="script-options">
        {scripts.map((script, index) => (
          <div
            key={index}
            className={`script-card ${selectedScript === script.title ? 'selected' : ''}`}
            onClick={() => setSelectedScript(script.title)}
          >
            <div className="script-left">
              <FaFileAlt size={22} color="#3b82f6" />
              <div>
                <p className="script-title">{script.title}</p>
              </div>
            </div>
            <button className="preview-button">Preview</button>
          </div>
        ))}
      </div>

      {!audioUrl ? (
        <div className="footer-buttons">
          <button className="back-button" onClick={onBack}>Back</button>
          <button
            className="next-button"
            disabled={!selectedScript || loading}
            onClick={handleGenerateVoice}
          >
            {loading ? 'Generating...' : 'Generate Voice'}
          </button>
        </div>
      ) : (
        <div className="footer-buttons">
          <button className="back-button" onClick={onBack}>Back</button>
          <button className="next-button" onClick={handleNext}>
            Next
          </button>
        </div>
      )}

      {audioUrl && (
        <div className="audio-player">
          <h3>Generated Voice Output</h3>
          <audio controls src={audioUrl}></audio>
        </div>
      )}


    </div>
  );
}

export default ChooseVoice;
