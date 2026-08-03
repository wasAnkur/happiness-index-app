const video = document.getElementById('video');
const canvas = document.getElementById('canvas');
const startButton = document.getElementById('startButton');
const captureButton = document.getElementById('captureButton');
const downloadButton = document.getElementById('downloadButton');
const sendButton = document.getElementById('sendButton');
const recipientEmail = document.getElementById('recipientEmail');
const status = document.getElementById('status');
let stream;

const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';
const EMAILJS_TEMPLATE_ID = 'YOUR_TEMPLATE_ID';
const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY';

startButton.addEventListener('click', async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    video.srcObject = stream;
    captureButton.disabled = false;
    startButton.textContent = 'Camera Ready';
    startButton.disabled = true;
    status.textContent = 'Camera is ready. Click Capture to take a photo.';
  } catch (err) {
    status.textContent = 'Unable to open your camera. Please allow webcam access.';
    console.error(err);
  }
});

captureButton.addEventListener('click', () => {
  if (!stream) {
    status.textContent = 'Start the camera first.';
    return;
  }

  const width = video.videoWidth;
  const height = video.videoHeight;

  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  context.drawImage(video, 0, 0, width, height);

  canvas.hidden = false;

  const imageData = context.getImageData(0, 0, width, height);
  const score = estimateHappinessIndex(imageData.data);

  status.innerHTML = `<strong>Happiness index:</strong> ${score}/100<br>The image was captured successfully.`;
  downloadButton.disabled = false;
  sendButton.disabled = false;
});

downloadButton.addEventListener('click', () => {
  const dataUrl = canvas.toDataURL('image/jpeg');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = 'happiness_capture.jpg';
  link.click();
});

sendButton.addEventListener('click', async () => {
  if (sendButton.disabled) return;

  const email = recipientEmail.value.trim();
  if (!email || !email.includes('@')) {
    status.textContent = 'Enter a valid recipient email before sending the photo.';
    return;
  }

  sendButton.disabled = true;
  sendButton.textContent = 'Sending...';

  try {
    await sendCapturedPhoto(email);
    status.textContent = `Photo sent to ${email}.`;
  } catch (err) {
    status.textContent = 'Unable to send the photo. Check your EmailJS configuration.';
    console.error(err);
  }

  sendButton.disabled = false;
  sendButton.textContent = 'Send Photo';
});

async function sendCapturedPhoto(email) {
  const dataUrl = canvas.toDataURL('image/jpeg');
  const base64Image = dataUrl.split(',')[1];

  const payload = {
    service_id: EMAILJS_SERVICE_ID,
    template_id: EMAILJS_TEMPLATE_ID,
    user_id: EMAILJS_PUBLIC_KEY,
    template_params: {
      to_email: email,
      message: 'Captured happiness index photo',
      image_base64: base64Image,
    },
  };

  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Email service responded with an error');
  }
}

function estimateHappinessIndex(pixelData) {
  let totalBrightness = 0;
  let totalWarmth = 0;
  let count = 0;

  for (let i = 0; i < pixelData.length; i += 4) {
    const red = pixelData[i];
    const green = pixelData[i + 1];
    const blue = pixelData[i + 2];
    const brightness = (red + green + blue) / 3;
    const warmth = red - blue;

    totalBrightness += brightness;
    totalWarmth += warmth;
    count += 1;
  }

  const averageBrightness = totalBrightness / count;
  const averageWarmth = totalWarmth / count;

  let score = 50;
  score += (averageBrightness / 255) * 30;
  score += (averageWarmth / 255) * 20;
  score = Math.round(Math.max(0, Math.min(100, score)));

  return score;
}
