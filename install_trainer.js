// The Train tab's trainer: Ostris' AI Toolkit at a pinned commit with the Windows fix (PR #1069), its own Python 3.12
// venv with CUDA 13 torch, the weights it trains against (about 9 GB) and the FFmpeg it reads songs with.
// Everything goes into app/trainer, which Ten Forward finds by itself. NVIDIA cards with 24 GB only.
module.exports = {
  requires: {
    bundle: "ai"
  },
  run: [
    {
      when: "{{!exists('app/trainer/ai-toolkit')}}",
      method: "shell.run",
      params: {
        path: "app",
        message: "git clone https://github.com/ostris/ai-toolkit trainer/ai-toolkit"
      }
    },
    {
      // the pinned commit, then the Windows fix on top (reset first, so running this again is safe)
      method: "shell.run",
      params: {
        path: "app",
        message: [
          "git -C trainer/ai-toolkit fetch origin",
          "git -C trainer/ai-toolkit checkout -f b69b98314557f7c8b08e11bbb14e48d959e6ab26",
          "git -C trainer/ai-toolkit apply ../../trainer_setup/pr1069-yue2-empty-cache.patch"
        ]
      }
    },
    {
      method: "shell.run",
      params: {
        venv: "trainer/venv",
        venv_python: "3.12",
        path: "app",
        message: [
          "uv pip install torch==2.13.0 torchvision==0.28.0 torchaudio==2.11.0 --index-url https://download.pytorch.org/whl/cu130",
          "uv pip install -r trainer/ai-toolkit/requirements.txt --index-strategy unsafe-best-match"
        ]
      }
    },
    {
      method: "fs.copy",
      params: {
        src: "app/trainer_setup/download_weights.py",
        dest: "app/trainer/download_weights.py"
      }
    },
    {
      method: "shell.run",
      params: {
        venv: "trainer/venv",
        path: "app",
        message: "python trainer/download_weights.py"
      }
    },
    {
      when: "{{!exists('app/trainer/ffmpeg/bin')}}",
      method: "fs.download",
      params: {
        url: "https://github.com/BtbN/FFmpeg-Builds/releases/download/latest/ffmpeg-n8.1-latest-win64-gpl-shared-8.1.zip",
        path: "app/trainer/ffmpeg.zip"
      }
    },
    {
      when: "{{!exists('app/trainer/ffmpeg/bin')}}",
      method: "shell.run",
      params: {
        path: "app/trainer",
        message: [
          "tar -xf ffmpeg.zip",
          "move ffmpeg-n8.1-latest-win64-gpl-shared-8.1 ffmpeg",
          "del ffmpeg.zip"
        ]
      }
    },
    {
      method: "notify",
      params: {
        html: "The trainer is installed. Start Ten Forward and open the Train tab."
      }
    }
  ]
}
