# Happiness Index Face Capture App

This project captures a photo from your webcam and saves it locally. It can also email the image to a recipient if you provide sender credentials.

## Setup

1. Install Python 3.9+.
2. Open PowerShell in this folder and install the webcam dependency:
   - `py -3 -m pip install opencv-python`
3. Run the app:
   - `py -3 app.py`
4. In the camera window:
   - Press SPACE to capture a photo.
   - Press Q to quit.

## Optional email sending

Set these environment variables before running:

- `RECIPIENT_EMAIL`
- `SENDER_EMAIL`
- `SENDER_PASSWORD`
- `OUTPUT_PATH` (optional)

Example:

```powershell
$env:RECIPIENT_EMAIL="you@example.com"
$env:SENDER_EMAIL="yourgmail@gmail.com"
$env:SENDER_PASSWORD="your-app-password"
python app.py
```

## Notes

- This is a simple prototype, not a full happiness-index AI model yet.
- The app currently captures and sends a photo for manual review.
- A future version could analyze the face and estimate mood from image features.
