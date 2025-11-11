import Phaser from 'phaser';

/**
 * Gestionnaire de sons synthétiques
 * Génère des sons programmatiquement sans assets externes
 */
export class SoundManager {
  private audioContext?: AudioContext;
  private masterVolume: number = 0.3;

  constructor(_scene: Phaser.Scene) {
    this.initAudioContext();
  }

  private initAudioContext(): void {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API non supportée');
    }
  }

  /**
   * Son de crash
   */
  playCrash(): void {
    if (!this.audioContext) return;

    const now = this.audioContext.currentTime;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    // Son de crash : bruit blanc descendant
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(200, now);
    oscillator.frequency.exponentialRampToValueAtTime(50, now + 0.3);

    gainNode.gain.setValueAtTime(this.masterVolume * 0.5, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

    oscillator.start(now);
    oscillator.stop(now + 0.3);
  }

  /**
   * Son de succès
   */
  playSuccess(): void {
    if (!this.audioContext) return;

    const now = this.audioContext.currentTime;

    // Première note
    this.playNote(440, now, 0.1);
    // Deuxième note
    this.playNote(554.37, now + 0.1, 0.1);
    // Troisième note
    this.playNote(659.25, now + 0.2, 0.2);
  }

  /**
   * Joue une note
   */
  private playNote(frequency: number, startTime: number, duration: number): void {
    if (!this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, startTime);

    gainNode.gain.setValueAtTime(this.masterVolume * 0.3, startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
  }

  /**
   * Son de moteur (idle)
   */
  playEngine(): OscillatorNode | null {
    if (!this.audioContext) return null;

    const now = this.audioContext.currentTime;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(80, now);

    gainNode.gain.setValueAtTime(this.masterVolume * 0.1, now);

    oscillator.start(now);

    return oscillator;
  }

  /**
   * Définir le volume maître
   */
  setVolume(volume: number): void {
    this.masterVolume = Math.max(0, Math.min(1, volume));
  }
}

