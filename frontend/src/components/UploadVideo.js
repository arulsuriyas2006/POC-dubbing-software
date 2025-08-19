
import React, { useState } from 'react';
import '../App.css';
import { FaUpload, FaLink } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

function UploadVideo() {
  const [activeTab, setActiveTab] = useState('upload');
  const [file, setFile] = useState(null);
  const [videoURL, setVideoURL] = useState('');
  const [transcription, setTranscription] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const isReadyToSubmit =
    (activeTab === 'upload' && file) ||
    (activeTab === 'url' && videoURL.trim().length > 0);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setTranscription('');
  };

  const handleTranscribe = async () => {
    setLoading(true);
    setTranscription('');

    try {
      let res, data;
      if (activeTab === 'upload') {
        const formData = new FormData();
        formData.append('file', file);

        res = await fetch('http://127.0.0.1:8000/transcribe/upload', {
          method: 'POST',
          body: formData,
        });
      } else {
        const formData = new FormData();
        formData.append('video_url', videoURL.trim());

        res = await fetch('http://127.0.0.1:8000/transcribe/url', {
          method: 'POST',
          body: formData,
        });
      }

      data = await res.json();
      if (res.ok) {
        setTranscription(data.transcription || 'No speech detected.');
      } else {
        setTranscription(`Transcription failed: ${data.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Transcription error:', err);
      setTranscription('Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    navigate('/language', { state: { transcription } });
  };

  return (
    <div className="container">
      <header>
        <h2><span className="globe-icon">🌐</span> Video Dubbing Studio</h2>
        <span className="step-info">Step 1 of 4</span>
      </header>

      <div className="steps">
        <div className="step active">1</div>
        <div className="step">2</div>
        <div className="step">3</div>
        <div className="step">4</div>
      </div>

      <h1>Upload Your Video</h1>
      <p className="subtitle">Choose how you want to provide your video</p>

      <div className="upload-box">
        <div className="tab-buttons">
          <button
            className={activeTab === 'upload' ? 'active' : ''}
            onClick={() => {
              setActiveTab('upload');
              setTranscription('');
              setVideoURL('');
            }}
          >
            <FaUpload size={15} className="icon-top" />
            <div>Upload File</div>
          </button>

          <button
            className={activeTab === 'url' ? 'active' : ''}
            onClick={() => {
              setActiveTab('url');
              setTranscription('');
              setFile(null);
            }}
          >
            <FaLink size={18} className="icon-top" />
            <div>Video URL</div>
          </button>
        </div>

        {activeTab === 'upload' ? (
          <div className="drop-area">
            <FaUpload size={24} className="icon-top" />
            <p><strong>Drop your video here</strong></p>
            <p>or click to browse files</p>
            <label className="file-upload-button">
              Choose Video File
              <input type="file" accept="video/*" onChange={handleFileChange} />
            </label>
            {file && <p className="file-name">📁 Selected: {file.name}</p>}
          </div>
        ) : (
          <div className="url-input">
            <input
              type="text"
              placeholder="Enter video URL..."
              value={videoURL}
              onChange={(e) => setVideoURL(e.target.value)}
            />
          </div>
        )}
      </div>

      <div className="footer-buttons">
        <button className="back-button" disabled>Back</button>
        {!transcription ? ( <button
          className="next-button"
          onClick={handleTranscribe}
          disabled={!isReadyToSubmit || loading}
        >
          {loading ? 'Transcribing...' : 'Get Transcript'}
        </button>):(<button className="next-button" onClick={handleNext}>
              Next
            </button>)}
      </div>

      {transcription && (
        <>
          <div className="transcription-box">
            <h3>📄 Transcription complete:</h3>
            {transcription}
          </div>
        </>
      )}
    </div>
  );
}

export default UploadVideo;
