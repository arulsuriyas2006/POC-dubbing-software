// import React from 'react';
// import '../App.css';
// import { FaEye, FaDownload } from 'react-icons/fa';

// function PreviewDownload({ onBack, onNewProject }) {
  
  
//   const videoDetails = {
//     original: 'English',
//     dubbedTo: 'Kannada',
//     voiceStyle: 'Casual Voice',
//     duration: '5:30',
//   };

//   return (
//     <div className="container">
//       <header>
//         <h2><span className="globe-icon">🌐</span> Video Dubbing Studio</h2>
//         <span className="step-info">Step 4 of 4</span>
//       </header>

//       <div className="steps">
//         <div className="step completed">1</div>
//         <div className="step completed">2</div>
//         <div className="step completed">3</div>
//         <div className="step active">4</div>
//       </div>

//       <h1>Preview & Download</h1>
//       <p className="subtitle">Your dubbed video is ready!</p>

//       <div className="preview-container">
//         <div className="video-box">
//           <div className="video-preview">
//             <span className="play-icon">▶</span>
//             <p>Video Preview</p>
//             <small>Kannada Dubbed Version</small>
//           </div>

//           <div className="video-info">
//             <div className="video-details">
//               <h4>Video Details</h4>
//               <p><strong>Original:</strong> {videoDetails.original}</p>
//               <p><strong>Dubbed to:</strong> {videoDetails.dubbedTo}</p>
//               <p><strong>Voice Style:</strong> {videoDetails.voiceStyle}</p>
//               <p><strong>Duration:</strong> {videoDetails.duration}</p>
//             </div>
//             <div className="video-actions">
//               <h4>Actions</h4>
//               <button className="btn preview">
//                 <FaEye /> Preview Video
//               </button>
//               <button className="btn download">
//                 <FaDownload /> Download Video
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="footer-buttons">
//         <button className="back-button" onClick={onBack}>Back</button>
//         <button className="green-button" onClick={onNewProject}>Start New Project</button>
//       </div>
//     </div>
//   );
// }

// export default PreviewDownload;


import React from 'react';
import '../App.css';
import { FaEye, FaDownload } from 'react-icons/fa';
import { useLocation } from 'react-router-dom'; // ✅ Import this

function PreviewDownload({ onBack, onNewProject }) {
  const location = useLocation(); // ✅ Access route state
  const dubbedVideoUrl = location.state?.dubbedVideoUrl || ''; // ✅ Get from state

  const videoDetails = {
    original: location.state?.originalLanguage || 'English',
    dubbedTo: location.state?.targetLanguage || 'Kannada',
    voiceStyle: location.state?.voiceStyle || 'Casual Voice',
    duration: location.state?.duration || '5:30',
  };

  return (
    <div className="container">
      <header>
        <h2><span className="globe-icon">🌐</span> Video Dubbing Studio</h2>
        <span className="step-info">Step 4 of 4</span>
      </header>

      <div className="steps">
        <div className="step completed">1</div>
        <div className="step completed">2</div>
        <div className="step completed">3</div>
        <div className="step active">4</div>
      </div>

      <h1>Preview & Download</h1>
      <p className="subtitle">Your dubbed video is ready!</p>

      <div className="preview-container">
        <div className="video-box">
          <div className="video-preview">
            {dubbedVideoUrl ? (
              <video src={dubbedVideoUrl} controls width="100%" />
            ) : (
              <>
                <span className="play-icon">▶</span>
                <p>Video Preview</p>
                <small>{videoDetails.dubbedTo} Dubbed Version</small>
              </>
            )}
          </div>

          <div className="video-info">
            <div className="video-details">
              <h4>Video Details</h4>
              <p><strong>Original:</strong> {videoDetails.original}</p>
              <p><strong>Dubbed to:</strong> {videoDetails.dubbedTo}</p>
              <p><strong>Voice Style:</strong> {videoDetails.voiceStyle}</p>
              <p><strong>Duration:</strong> {videoDetails.duration}</p>
            </div>
            <div className="video-actions">
              <h4>Actions</h4>
              <a href={dubbedVideoUrl} target="_blank" rel="noopener noreferrer" className="btn preview">
                <FaEye /> Preview Video
              </a>
              <a href={dubbedVideoUrl} download className="btn download">
                <FaDownload /> Download Video
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-buttons">
        <button className="back-button" onClick={onBack}>Back</button>
        <button className="green-button" onClick={onNewProject}>Start New Project</button>
      </div>
    </div>
  );
}

export default PreviewDownload;
