// Web Audio API Synthesizer and Audio Controller for the 3D Mansion
// Streamlines audio playback to stream ONLY the requested YouTube background song (CYxo6rXfTus) programmatically.
// All other sound effects (wind, footsteps, door creaks, fireworks) are disabled per user request.

class SoundController {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    
    // YouTube player integration variables
    this.ytPlayer = null;
    this.ytReady = false;
    this.isMusicPlaying = false;
    this.isMuted = false;

    this.initYouTube();
  }

  // Initialize YouTube Iframe Player dynamically in background
  initYouTube() {
    if (typeof window === "undefined") return;

    // 1. Create a hidden element for YouTube player
    const div = document.createElement("div");
    div.id = "yt-player-placeholder";
    div.style.position = "absolute";
    div.style.width = "0px";
    div.style.height = "0px";
    div.style.opacity = "0";
    div.style.pointerEvents = "none";
    document.body.appendChild(div);

    // 2. Load YouTube script tag if not already loaded
    if (!window.YT) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      const firstScriptTag = document.getElementsByTagName("script")[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
    }

    // 3. Register global callback for player creation
    if (window.YT && window.YT.Player) {
      this.createPlayer();
    } else {
      window.onYouTubeIframeAPIReady = () => {
        this.createPlayer();
      };
    }
  }

  createPlayer() {
    try {
      this.ytPlayer = new window.YT.Player("yt-player-placeholder", {
        height: "0",
        width: "0",
        videoId: "CYxo6rXfTus",
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
          loop: 1,
          playlist: "CYxo6rXfTus"
        },
        events: {
          onReady: () => {
            this.ytReady = true;
            console.log("YouTube Player is ready.");
            this.ytPlayer.setVolume(50); // Set moderate background music volume
            
            // If music start was requested before the player was ready, launch it now
            if (this.isMusicPlaying) {
              if (this.isMuted) {
                this.ytPlayer.mute();
              } else {
                this.ytPlayer.unMute();
              }
              this.ytPlayer.playVideo();
            }
          },
          onStateChange: (event) => {
            // Loop video when ended
            if (event.data === window.YT.PlayerState.ENDED) {
              this.ytPlayer.playVideo();
            }
          }
        }
      });
    } catch (e) {
      console.error("Error creating YouTube player instance", e);
    }
  }

  // Placeholder context init (retained for backward compatibility but muted)
  init() {}
  resume() {}

  // Set muting across YouTube Player
  mute() {
    this.isMuted = true;
    if (this.ytPlayer && this.ytReady) {
      try {
        this.ytPlayer.mute();
      } catch (e) {}
    }
  }

  unmute() {
    this.isMuted = false;
    if (this.ytPlayer && this.ytReady) {
      try {
        this.ytPlayer.unMute();
      } catch (e) {}
    }
  }

  // Start background song loop
  startPianoMusic() {
    this.isMusicPlaying = true;

    if (this.ytPlayer && this.ytReady) {
      try {
        if (this.isMuted) {
          this.ytPlayer.mute();
        } else {
          this.ytPlayer.unMute();
        }
        this.ytPlayer.playVideo();
        console.log("YouTube background music started.");
      } catch (e) {
        console.error("Error playing YouTube background music", e);
      }
    } else {
      console.log("YouTube player not ready yet. Will play automatically when ready.");
    }
  }

  // Stop background song loop
  stopPianoMusic() {
    this.isMusicPlaying = false;
    if (this.ytPlayer && this.ytReady) {
      try {
        this.ytPlayer.pauseVideo();
        console.log("YouTube background music paused.");
      } catch (e) {}
    }
  }

  // Deactivated sound effect placeholders per user requests (only YouTube background music remains active)
  startWind() {}
  stopWind(duration = 2.0) {}
  playFootstep() {}
  playDoorCreak() {}
  playThump(intensity = 1.0) {}
  playSparkles() {}
  playGiftExplosion() {}
  playFirework() {}
}

const soundController = new SoundController();
export default soundController;
