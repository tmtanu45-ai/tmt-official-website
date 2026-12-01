type SoundName = 'sonicLogo' | 'intro' | 'click' | 'success' | 'error' | 'notification' | 'adminNotification' | 'ambient';

interface SoundConfig { src: string; volume?: number; preload?: boolean; }

const SOUND_CONFIGS: Record<SoundName, SoundConfig> = {
  sonicLogo: { src: '/sounds/sonic-logo.mp3', volume: 0.5, preload: true },
  intro: { src: '/sounds/intro.mp3', volume: 0.4, preload: true },
  click: { src: '/sounds/click.mp3', volume: 0.15, preload: false },
  success: { src: '/sounds/success.mp3', volume: 0.3, preload: false },
  error: { src: '/sounds/error.mp3', volume: 0.25, preload: false },
  notification: { src: '/sounds/notification.mp3', volume: 0.3, preload: false },
  adminNotification: { src: '/sounds/admin-notification.mp3', volume: 0.35, preload: false },
  ambient: { src: '/sounds/ambient.mp3', volume: 0.08, preload: false },
};

class AudioManager {
  private audioElements: Map<SoundName, HTMLAudioElement> = new Map();
  private enabled: boolean = true;
  private initialized: boolean = false;
  private userInteracted: boolean = false;
  private pendingSounds: SoundName[] = [];

  constructor() {
    if (typeof window !== 'undefined') { this.loadPreference(); this.setupUserInteraction(); }
  }

  private loadPreference(): void { try { const stored = localStorage.getItem('tmt-sound-enabled'); if (stored !== null) this.enabled = JSON.parse(stored); } catch { this.enabled = true; } }
  private savePreference(): void { try { localStorage.setItem('tmt-sound-enabled', JSON.stringify(this.enabled)); } catch {} }

  private setupUserInteraction(): void {
    const enableAudio = () => { this.userInteracted = true; this.playPendingSounds(); document.removeEventListener('click', enableAudio); document.removeEventListener('keydown', enableAudio); document.removeEventListener('touchstart', enableAudio); };
    document.addEventListener('click', enableAudio, { once: true, passive: true });
    document.addEventListener('keydown', enableAudio, { once: true, passive: true });
    document.addEventListener('touchstart', enableAudio, { once: true, passive: true });
  }

  private playPendingSounds(): void { this.pendingSounds.forEach(name => this.play(name)); this.pendingSounds = []; }

  async initialize(): Promise<void> {
    if (this.initialized) return;
    try {
      await Promise.all(Object.entries(SOUND_CONFIGS).filter(([,c]) => c.preload).map(([n,c]) => this.loadSound(n as SoundName, c)));
      this.initialized = true;
    } catch (e) { console.warn('Audio preload failed:', e); }
  }

  private async loadSound(name: SoundName, config: SoundConfig): Promise<HTMLAudioElement> {
    return new Promise((resolve, reject) => {
      const audio = new Audio(config.src);
      audio.volume = config.volume ?? 0.5; audio.preload = 'auto';
      audio.addEventListener('canplaythrough', () => resolve(audio), { once: true });
      audio.addEventListener('error', () => reject(new Error(`Failed to load ${name}`)), { once: true });
      this.audioElements.set(name, audio); audio.load();
    });
  }

  async play(name: SoundName, options?: { volume?: number; force?: boolean }): Promise<void> {
    if (!this.enabled && !options?.force) return;
    if (!this.userInteracted && !options?.force) { this.pendingSounds.push(name); return; }
    try {
      let audio = this.audioElements.get(name);
      if (!audio) { const config = SOUND_CONFIGS[name]; if (!config) return; audio = await this.loadSound(name, config); }
      const clone = audio.cloneNode() as HTMLAudioElement;
      clone.volume = options?.volume ?? audio.volume ?? 0.5;
      clone.play().catch(() => {});
    } catch (e) { console.warn(`Failed to play sound ${name}:`, e); }
  }

  stop(name: SoundName): void { const audio = this.audioElements.get(name); if (audio) { audio.pause(); audio.currentTime = 0; } }
  stopAll(): void { this.audioElements.forEach(a => { a.pause(); a.currentTime = 0; }); }
  setEnabled(enabled: boolean): void { this.enabled = enabled; this.savePreference(); if (!enabled) this.stopAll(); }
  isEnabled(): boolean { return this.enabled; }
}

export const audioManager = new AudioManager();
export const playSound = (name: SoundName, options?: { volume?: number; force?: boolean }) => audioManager.play(name, options);
export const setSoundEnabled = (enabled: boolean) => audioManager.setEnabled(enabled);
export const isSoundEnabled = () => audioManager.isEnabled();
export const initializeAudio = () => audioManager.initialize();