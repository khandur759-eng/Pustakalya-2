// Realistic synthesized multi-sample paper acoustic engine via Web Audio API & Haptics
// Zero dependencies, fully offline, physical velocity/variation simulation

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (!audioCtx && typeof window !== 'undefined') {
      const AudioContextClass =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        audioCtx = new AudioContextClass();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

/**
 * Triggers subtle device haptic feedback on mobile/tablet devices
 */
export function triggerHapticFeedback(pattern: number | number[] = 10) {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  } catch {
    // Graceful fallback for unsupported browsers
  }
}

export type PageTurnStyle = 'crisp' | 'gentle' | 'rustle';

/**
 * Plays physical multi-layered acoustic paper turning sounds with natural variations
 */
export function playPageTurnSound(style: PageTurnStyle = 'crisp') {
  try {
    triggerHapticFeedback(8);

    const ctx = getAudioContext();
    if (!ctx) return;

    const duration = style === 'crisp' ? 0.14 : style === 'rustle' ? 0.22 : 0.18;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Generate fibrous paper brushing noise with microscopic friction ripples
    for (let i = 0; i < bufferSize; i++) {
      const progress = i / bufferSize;
      // Exponential friction curve with paper crease flutter
      const envelope = Math.sin(progress * Math.PI) * Math.exp(-progress * 1.8);
      const microFlutter = 0.85 + 0.15 * Math.sin(progress * 42.0);
      const randomFriction = Math.random() * 2 - 1;
      data[i] = randomFriction * envelope * microFlutter;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;

    // Dual-band filtration simulating paper parchment frequency resonance (800Hz - 3400Hz)
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    const baseFreq = style === 'crisp' ? 1750 : style === 'rustle' ? 1200 : 1450;
    // Slight randomized pitch variation to avoid robotic repetition
    const freqVariation = baseFreq + (Math.random() * 160 - 80);
    bandpass.frequency.setValueAtTime(freqVariation, ctx.currentTime);
    bandpass.Q.setValueAtTime(style === 'crisp' ? 2.4 : 1.6, ctx.currentTime);

    // Highpass filter for crisp paper edge texture
    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(450, ctx.currentTime);

    // Dynamics gain envelope
    const gainNode = ctx.createGain();
    const peakGain = style === 'crisp' ? 0.22 : 0.16;
    gainNode.gain.setValueAtTime(0.001, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(peakGain, ctx.currentTime + duration * 0.25);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noiseSource.connect(bandpass);
    bandpass.connect(highpass);
    highpass.connect(gainNode);
    gainNode.connect(ctx.destination);

    noiseSource.start();
  } catch {
    // Ignore audio errors gracefully if blocked by autoplay policies
  }
}
