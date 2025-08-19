import os
import whisper
import yt_dlp
import subprocess
import re

model = whisper.load_model("base")

def sanitize_filename(name: str) -> str:
    return re.sub(r'[<>:"/\\|?*\uFFFD]', '', name).strip()

def download_youtube_video(url: str, output_dir="uploads") -> str:
    os.makedirs(output_dir, exist_ok=True)
    ydl_opts = {
        'format': 'bestaudio/best',
        'outtmpl': os.path.join(output_dir, '%(title)s.%(ext)s'),
        'quiet': True,
        'noplaylist': True,
    }

    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        info = ydl.extract_info(url, download=True)
        downloaded_path = ydl.prepare_filename(info)

        clean_name = sanitize_filename(os.path.basename(downloaded_path))
        clean_path = os.path.join(output_dir, clean_name)

        if clean_path != downloaded_path:
            os.rename(downloaded_path, clean_path)

        return clean_path

def convert_to_wav(input_path: str) -> str:
    base, _ = os.path.splitext(input_path)
    wav_path = f"{base}.wav"

    if not os.path.isfile(input_path):
        raise FileNotFoundError(f"File not found: {input_path}")

    print(f"🎬 Converting with ffmpeg: {input_path} ➡️ {wav_path}")

    command = [
        "ffmpeg", "-y",
        "-i", input_path,
        "-ar", "16000",
        "-ac", "1",
        wav_path
    ]

    try:
        subprocess.run(command, check=True)
    except Exception as e:
        raise RuntimeError(f"FFmpeg failed: {str(e)}")

    return wav_path

def transcribe_audio(file_path: str) -> str:
    try:
        print(f"🔍 Starting transcription for: {file_path}")
        wav_path = convert_to_wav(file_path)
        print(f"✅ WAV created: {wav_path}")
        result = model.transcribe(wav_path, language="en", fp16=False)
        return result["text"]
    except Exception as e:
        raise RuntimeError(f"Transcription failed: {str(e)}")

