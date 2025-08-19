
import React, { useState } from 'react';
import { FaGlobe } from 'react-icons/fa';
import { useLocation, useNavigate } from 'react-router-dom';
import '../App.css';

function TargetLanguage({ onBack }) {
  const location = useLocation();
  const navigate = useNavigate();
  const transcription = location.state?.transcription || '';

  const [selectedLang, setSelectedLang] = useState(null);
  const [translatedText, setTranslatedText] = useState('');
  const [loading, setLoading] = useState(false);

  const languages = [
    { name: 'Hindi', label: 'हिन्दी' },
    { name: 'Tamil', label: 'தமிழ்' },
    { name: 'Telugu', label: 'తెలుగు' },
    { name: 'Bengali', label: 'বাংলা' },
    { name: 'Marathi', label: 'मराठी' },
    { name: 'Gujarati', label: 'ગુજરાતી' },
    { name: 'Kannada', label: 'ಕನ್ನಡ' },
    { name: 'Malayalam', label: 'മലയാളം' },
  ];

  const handleTranslate = async () => {
    if (!selectedLang) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('text', transcription);
      formData.append('target_lang', selectedLang);

      const res = await fetch('http://127.0.0.1:8000/translate', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (data.translated_text) {
        setTranslatedText(data.translated_text);
      } else {
        alert('Translation failed');
      }
    } catch (err) {
      console.error(err);
      alert('Error translating text');
    } finally {
      setLoading(false);
    }
  };

  const goToChooseVoice = () => {
    navigate('/voice', { state: { translatedText, selectedLang } });
  };
  return (
    <div className="container">
      <header>
        <h2><span className="globe-icon">🌐</span> Video Dubbing Studio</h2>
        <span className="step-info">Step 2 of 4</span>
      </header>

      <div className="steps">
        <div className="step completed">1</div>
        <div className="step active">2</div>
        <div className="step">3</div>
        <div className="step">4</div>
      </div>

      <h1>Select Target Language</h1>
      <p className="subtitle">Choose the language for dubbing your video</p>

      <div className="language-grid">
        {languages.map((lang) => (
          <div
            key={lang.name}
            className={`language-card ${selectedLang === lang.name ? 'selected' : ''}`}
            onClick={() => setSelectedLang(lang.name)}
          >
            <FaGlobe size={24} />
            <p>{lang.name}</p>
            <p>{lang.label}</p>
          </div>
        ))}
      </div>

      {!translatedText ? (
      <div className="footer-buttons">
        <button className="back-button" onClick={onBack}>Back</button>
        <button
          className="next-button"
          onClick={handleTranslate}
          disabled={!selectedLang || loading}
        >
          {loading ? 'Translating...' : 'Translate Text'}
        </button>
      </div>):(
              <div className="footer-buttons">
        <button className="back-button" onClick={onBack}>Back</button>
        <button
              className="next-button"
              onClick={goToChooseVoice}
            >
              Next
            </button>
      </div>   )}
            {translatedText && (
        <>
          <div className="transcription-box">
            <h3>📄 Translate complete:</h3>
            {translatedText}
          </div>
        </>
      )}
   
    
      
    </div>
  );
}

export default TargetLanguage;
