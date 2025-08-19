import './App.css';
import UploadVideo from './components/UploadVideo';
import TargetLanguage from './components/TargetLanguage';
import ChooseVoice from './components/ChooseVoice';
import PreviewDownload from './components/PreviewDownload';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<UploadVideo />} />
        <Route path="/language" element={<TargetLanguage />} />
        <Route path="/voice" element={<ChooseVoice />} />
        <Route path="/preview" element={<PreviewDownload />} />
      </Routes>
    </Router>
  );
}

export default App;
