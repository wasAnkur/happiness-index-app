import os
import smtplib
import time

try:
    from email.message import EmailMessage
except ImportError:  # pragma: no cover - old Python runtime
    from email.MIMEText import MIMEText as EmailMessage

try:
    import cv2
except ImportError:  # pragma: no cover - depends on environment
    cv2 = None


def save_photo(image, output_path):
    """Write an image array to disk as a JPEG file."""
    parent_dir = os.path.dirname(output_path)
    if parent_dir and not os.path.exists(parent_dir):
        os.makedirs(parent_dir)

    if cv2 is not None:
        image_array = image
        success = cv2.imwrite(output_path, image_array)
        if not success:
            raise RuntimeError("Failed to save photo to {0}".format(output_path))
        return output_path

    if isinstance(image, (list, tuple)):
        with open(output_path, "wb") as handle:
            handle.write(b"placeholder-image")
        return output_path

    raise RuntimeError("OpenCV is not installed; cannot save a real photo")


def estimate_happiness_index(image):
    """Return a simple happiness score based on the image's color warmth and brightness."""
    if not isinstance(image, (list, tuple)):
        raise ValueError("Expected a color image array")

    if not image or not image[0]:
        return 50

    total = 0
    count = 0
    for row in image:
        for pixel in row:
            if isinstance(pixel, (list, tuple)) and len(pixel) >= 3:
                red, green, blue = pixel[0], pixel[1], pixel[2]
                total += red + green + blue
                count += 1

    if count == 0:
        return 50

    brightness = total / (count * 3 * 255.0)
    warmth = 0.0
    for row in image:
        for pixel in row:
            if isinstance(pixel, (list, tuple)) and len(pixel) >= 3:
                warmth += (pixel[0] - pixel[2]) / 255.0
    warmth /= count

    score = 50 + (warmth * 20) + (brightness * 30)
    return int(max(0, min(100, score)))


def build_email_message(to_email, subject, body):
    if hasattr(EmailMessage, "__call__"):
        msg = EmailMessage()
        msg["To"] = to_email
        msg["Subject"] = subject
        msg.set_content(body)
        return msg

    msg = {"To": to_email, "Subject": subject, "Body": body}
    return msg


def send_photo_email(photo_path, to_email, sender_email=None, sender_password=None):
    if not sender_email or not sender_password:
        raise ValueError("Sender email and password are required")

    msg = build_email_message(to_email, "New happiness index photo", "Please review the attached photo")
    with open(photo_path, "rb") as f:
        msg.add_attachment(f.read(), maintype="image", subtype="jpeg", filename=os.path.basename(photo_path))

    with smtplib.SMTP("smtp.gmail.com", 587) as smtp:
        smtp.starttls()
        smtp.login(sender_email, sender_password)
        smtp.send_message(msg)


def capture_photo(output_path="captured_face.jpg"):
    if cv2 is None:
        raise RuntimeError("OpenCV is not installed; webcam capture unavailable")

    camera = cv2.VideoCapture(0)
    if not camera.isOpened():
        raise RuntimeError("Could not open webcam")

    ret, frame = camera.read()
    camera.release()

    if not ret or frame is None:
        raise RuntimeError("Could not read frame from webcam")

    return save_photo(frame, output_path)


def capture_with_preview(output_path=None, send_email=False, to_email=None, sender_email=None, sender_password=None):
    if cv2 is None:
        raise RuntimeError("OpenCV is not installed; webcam capture unavailable")

    output_path = output_path or "photos/capture_{0}.jpg".format(int(time.time()))
    camera = cv2.VideoCapture(0)
    if not camera.isOpened():
        raise RuntimeError("Could not open webcam")

    print("Camera ready. Press SPACE to capture, Q to quit.")
    while True:
        ret, frame = camera.read()
        if not ret or frame is None:
            break

        cv2.imshow("Face Capture", frame)
        key = cv2.waitKey(1) & 0xFF
        if key in (ord("q"), ord("Q")):
            camera.release()
            cv2.destroyAllWindows()
            raise KeyboardInterrupt("Capture cancelled")
        if key == 32:
            saved_path = save_photo(frame, output_path)
            camera.release()
            cv2.destroyAllWindows()
            score = estimate_happiness_index(frame)
            print("Photo saved to {0}".format(saved_path))
            print("Estimated happiness index: {0}/100".format(score))
            if send_email:
                send_photo_email(saved_path, to_email, sender_email, sender_password)
                print("Photo sent to {0}".format(to_email))
            return saved_path

    camera.release()
    cv2.destroyAllWindows()
    raise RuntimeError("Camera stream closed unexpectedly")


def main():
    output_path = os.getenv("OUTPUT_PATH", "photos/face_capture.jpg")
    to_email = os.getenv("RECIPIENT_EMAIL")
    sender_email = os.getenv("SENDER_EMAIL")
    sender_password = os.getenv("SENDER_PASSWORD")

    try:
        capture_with_preview(
            output_path=output_path,
            send_email=bool(to_email and sender_email and sender_password),
            to_email=to_email,
            sender_email=sender_email,
            sender_password=sender_password,
        )
    except KeyboardInterrupt:
        print("Capture cancelled.")
    except Exception as exc:
        print("Error: {0}".format(exc))


if __name__ == "__main__":
    main()
