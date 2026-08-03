import os
import shutil
import tempfile
import unittest

from app import build_email_message, estimate_happiness_index, save_photo


class AppTests(unittest.TestCase):
    def test_save_photo_writes_file(self):
        tmpdir = tempfile.mkdtemp()
        try:
            output_path = os.path.join(tmpdir, "capture.jpg")
            image = [
                [(0, 0, 0), (0, 0, 0)],
                [(0, 0, 0), (0, 0, 0)],
            ]
            save_photo(image, output_path)
            self.assertTrue(os.path.exists(output_path))
        finally:
            shutil.rmtree(tmpdir)

    def test_estimate_happiness_index_returns_score(self):
        image = [
            [(255, 220, 180), (245, 210, 170)],
            [(230, 190, 150), (250, 220, 180)],
        ]
        score = estimate_happiness_index(image)
        self.assertGreaterEqual(score, 50)
        self.assertLessEqual(score, 100)

    def test_build_email_message_uses_recipient(self):
        message = build_email_message("you@example.com", "Test", "Hello")
        self.assertEqual(message["To"], "you@example.com")
        self.assertEqual(message["Subject"], "Test")


if __name__ == "__main__":
    unittest.main()
