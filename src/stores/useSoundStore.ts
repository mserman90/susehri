import { create } from 'zustand';
import { Howl } from 'howler';

interface SoundState {
  isMuted: boolean;
  volume: number;
  sounds: {
    bgMusic?: Howl;
    waterFlow?: Howl;
    buildingPlace?: Howl;
    buildingUpgrade?: Howl;
    buildingRemove?: Howl;
    buttonClick?: Howl;
  };
  
  initSounds: () => void;
  toggleMute: () => void;
  setVolume: (volume: number) => void;
  playSound: (soundName: keyof SoundState['sounds']) => void;
  stopSound: (soundName: keyof SoundState['sounds']) => void;
}

export const useSoundStore = create<SoundState>((set, get) => ({
  isMuted: false,
  volume: 0.5,
  sounds: {},
  
  initSounds: () => {
    // Background ambient city music (looping)
    const bgMusic = new Howl({
      src: ['https://assets.mixkit.co/music/preview/mixkit-tech-house-vibes-130.mp3'],
      loop: true,
      volume: 0.3,
      autoplay: false,
    });
    
    // Water flowing sound (looping for ambient)
    const waterFlow = new Howl({
      src: ['https://assets.mixkit.co/sfx/preview/mixkit-water-stream-in-a-fountain-2394.mp3'],
      loop: true,
      volume: 0.2,
      autoplay: false,
    });
    
    // Building placement sound
    const buildingPlace = new Howl({
      src: ['https://assets.mixkit.co/sfx/preview/mixkit-construction-site-ambience-1405.mp3'],
      volume: 0.4,
    });
    
    // Building upgrade sound
    const buildingUpgrade = new Howl({
      src: ['https://assets.mixkit.co/sfx/preview/mixkit-arcade-game-jump-coin-216.mp3'],
      volume: 0.5,
    });
    
    // Building remove sound
    const buildingRemove = new Howl({
      src: ['https://assets.mixkit.co/sfx/preview/mixkit-explosion-hit-1704.mp3'],
      volume: 0.3,
    });
    
    // Button click sound
    const buttonClick = new Howl({
      src: ['https://assets.mixkit.co/sfx/preview/mixkit-select-click-1109.mp3'],
      volume: 0.3,
    });
    
    set({
      sounds: {
        bgMusic,
        waterFlow,
        buildingPlace,
        buildingUpgrade,
        buildingRemove,
        buttonClick,
      },
    });
  },
  
  toggleMute: () => {
    const { isMuted, sounds } = get();
    const newMuted = !isMuted;
    
    Object.values(sounds).forEach(sound => {
      if (sound) {
        sound.mute(newMuted);
      }
    });
    
    set({ isMuted: newMuted });
  },
  
  setVolume: (volume: number) => {
    const { sounds } = get();
    
    // Update volume for all sounds except bg music and water (they have their own lower volumes)
    sounds.buildingPlace?.volume(volume * 0.4);
    sounds.buildingUpgrade?.volume(volume * 0.5);
    sounds.buildingRemove?.volume(volume * 0.3);
    sounds.buttonClick?.volume(volume * 0.3);
    sounds.bgMusic?.volume(volume * 0.3);
    sounds.waterFlow?.volume(volume * 0.2);
    
    set({ volume });
  },
  
  playSound: (soundName) => {
    const { sounds, isMuted } = get();
    const sound = sounds[soundName];
    
    if (sound && !isMuted) {
      sound.play();
    }
  },
  
  stopSound: (soundName) => {
    const { sounds } = get();
    const sound = sounds[soundName];
    
    if (sound) {
      sound.stop();
    }
  },
}));
