<<<<<<< HEAD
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

## Website version

The browser page captures a live webcam photo, calculates a happiness score, and lets you send the photo via email.

### EmailJS setup

This site uses EmailJS to send the captured photo directly from the browser. To enable it:

1. Create an EmailJS account at https://www.emailjs.com/
2. Add an email service (for example Gmail or SMTP).
3. Create an email template with these variables:
   - `to_email`
   - `message`
   - `image_data_url`
4. In the template body, use the image variable as HTML:

```html
<p>{{message}}</p>
<img src="{{image_data_url}}" alt="Captured photo" style="max-width: 100%; height: auto;" />
```

5. Update `script.js` with your EmailJS IDs:
   - `EMAILJS_SERVICE_ID`
   - `EMAILJS_TEMPLATE_ID`
   - `EMAILJS_PUBLIC_KEY`

6. Optionally, set the template to send to the recipient address from `to_email`.

### Notes

- The happiness index is an estimate based on image brightness and color warmth.
- This is a static browser app, so email sending depends on the EmailJS configuration.
- GitHub Pages can host this website directly from the repo root.
