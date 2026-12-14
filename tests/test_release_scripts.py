import pathlib
import sys
import unittest

SCRIPTS_DIR = pathlib.Path(__file__).resolve().parent.parent / "scripts"
sys.path.insert(0, str(SCRIPTS_DIR))

from extract_release_notes import extract_section  # noqa: E402
from release import compute_next_version  # noqa: E402


class ReleaseScriptTests(unittest.TestCase):
    def test_compute_next_version_semver_transitions(self):
        self.assertEqual(compute_next_version("1.0.0", "patch", True), "1.0.1-beta01")
        self.assertEqual(compute_next_version("1.0.0", "minor", True), "1.1.0-beta01")
        self.assertEqual(compute_next_version("1.0.0", "major", True), "2.0.0-beta01")
        self.assertEqual(compute_next_version("1.0.1-beta01", "beta", False), "1.0.1-beta02")
        self.assertEqual(compute_next_version("1.0.1-beta01", "minor", True), "1.1.0-beta01")
        self.assertEqual(compute_next_version("1.1.0-beta03", "stable", False), "1.1.0")
        self.assertEqual(compute_next_version("1.0.0", "patch", False), "1.0.1")
        self.assertEqual(compute_next_version("1.0.0", "minor", False), "1.1.0")
        self.assertEqual(compute_next_version("1.0.0", "major", False), "2.0.0")
        self.assertEqual(compute_next_version("1.0.0", "2.3.4-beta01", False), "2.3.4-beta01")

    def test_extract_release_notes_section(self):
        sample = (
            "# Changelog\n\n"
            "## [v1.1.0-beta02] - 2026-12-14\n\n"
            "### Added\n"
            "- **Music card:** Added favorite button.\n\n"
            "## [v1.1.0-beta01] - 2026-12-14\n\n"
            "### Fixed\n"
            "- **Popup:** Fixed overflow.\n"
        )
        body, prev_tag = extract_section(sample, "v1.1.0-beta02")
        self.assertIn("Added favorite button.", body)
        self.assertNotIn("Fixed overflow.", body)
        self.assertEqual(prev_tag, "v1.1.0-beta01")


if __name__ == "__main__":
    unittest.main()
