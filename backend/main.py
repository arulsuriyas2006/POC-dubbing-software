
from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from googletrans import Translator
from gtts import gTTS
import os
import subprocess
from utils import download_youtube_video, transcribe_audio, sanitize_filename

app = FastAPI()

# Allow all origins (development)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Directories
UPLOAD_DIR = "uploads"
AUDIO_DIR = "audio"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(AUDIO_DIR, exist_ok=True)

# Serve audio files
app.mount("/audio", StaticFiles(directory=AUDIO_DIR), name="audio")

# Translator
translator = Translator()

# Supported language codes for gTTS
LANG_CODES = {
    "Hindi": "hi",
    "Tamil": "ta",
    "Telugu": "te",
    "Bengali": "bn",
    "Marathi": "mr",
    "Gujarati": "gu",
    "Kannada": "kn",
    "Malayalam": "ml",
}

# ---------- STEP 1: Upload & Transcribe ----------
@app.post("/transcribe/upload")
async def transcribe_upload(file: UploadFile = File(...)):
    try:
        original_filename = sanitize_filename(file.filename)
        file_path = os.path.join(UPLOAD_DIR, original_filename)

        with open(file_path, "wb") as f:
            f.write(await file.read())

        text = transcribe_audio(file_path)
        return {"transcription": text, "video_path": file_path}

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

# ---------- STEP 2: Transcribe from URL ----------
@app.post("/transcribe/url")
async def transcribe_url(video_url: str = Form(...)):
    try:
        file_path = download_youtube_video(video_url.strip())
        text = transcribe_audio(file_path)
        return {"transcription": text, "video_path": file_path}

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

# ---------- STEP 3: Translate ----------
@app.post("/translate")
async def translate_text(text: str = Form(...), target_lang: str = Form(...)):
    try:
        target_code = LANG_CODES.get(target_lang)
        if not target_code:
            return JSONResponse(content={"error": "Unsupported language"}, status_code=400)

        translated = translator.translate(text, dest=target_code)
        return {"translated_text": translated.text, "lang_code": target_code}

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)

# ---------- STEP 4: Generate Only TTS Audio ----------
@app.post("/tts")
async def text_to_speech(
    text: str = Form(...),
    lang_code: str = Form(...)
):
    try:
        if not text.strip():
            return JSONResponse(content={"error": "Text is empty"}, status_code=400)

        if lang_code not in LANG_CODES.values():
            return JSONResponse(content={"error": f"Unsupported lang_code: {lang_code}"}, status_code=400)

        audio_file = os.path.join(AUDIO_DIR, "dubbed_audio.mp3")
        tts = gTTS(text=text, lang=lang_code)
        tts.save(audio_file)

        return FileResponse(audio_file, media_type="audio/mpeg", filename="dubbed_audio.mp3")

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)


# ---------- STEP 5: Generate TTS & Merge with Video ----------
@app.post("/tts_merge")
async def text_to_speech_and_merge(
    text: str = Form(...),
    lang_code: str = Form(...),
    video_path: str = Form(...)
):
    try:
        if not text.strip():
            return JSONResponse(content={"error": "Text is empty"}, status_code=400)

        if lang_code not in LANG_CODES.values():
            return JSONResponse(content={"error": f"Unsupported lang_code: {lang_code}"}, status_code=400)

        audio_file = os.path.join(UPLOAD_DIR, "dubbed_audio.mp3")
        tts = gTTS(text=text, lang=lang_code)
        tts.save(audio_file)

        output_video = os.path.join(UPLOAD_DIR, "dubbed_video.mp4")
        cmd = [
            "ffmpeg",
            "-i", video_path,
            "-i", audio_file,
            "-c:v", "copy",
            "-map", "0:v:0",
            "-map", "1:a:0",
            "-shortest",
            output_video,
            "-y"
        ]
        subprocess.run(cmd, check=True)

        return FileResponse(output_video, media_type="video/mp4", filename="dubbed_video.mp4")

    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)
