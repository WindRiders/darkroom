// ─── 声效系统 ───
// 使用 Web Audio API 生成环境音和提示音，无需外部文件

export type SoundEffect =
  | 'ambient_rain'     // 雨声环境
  | 'ambient_hum'      // 空调嗡嗡声
  | 'ambient_wind'     // 远处风声
  | 'clue_found'       // 发现线索
  | 'key_discovery'    // 发现关键线索
  | 'contradiction'    // 发现矛盾
  | 'accusation'       // 指认
  | 'correct'          // 指认正确
  | 'wrong'            // 指认错误
  | 'page_turn'        // 翻页/切换
  | 'door_close';      // 关门

class SoundEngine {
  private ctx: AudioContext | null = null;
  private ambientNodes: AudioNode[] = [];
  private enabled = true;

  private getCtx(): AudioContext {
    if (!this.ctx) {
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  toggle(): boolean {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.stopAmbient();
    }
    return this.enabled;
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  // ─── 环境音 ───

  playAmbient(type: 'rain' | 'hum' | 'wind' = 'rain'): void {
    if (!this.enabled) return;
    this.stopAmbient();

    const ctx = this.getCtx();

    if (type === 'rain') {
      // 雨声：白噪声 + 低频过滤
      this.createRainAmbient(ctx);
    } else if (type === 'hum') {
      // 空调嗡嗡：低频正弦波
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 55;
      gain.gain.value = 0.03;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      this.ambientNodes = [osc, gain];
    } else if (type === 'wind') {
      // 远处风声：带调制的噪声
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.02;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const gain = ctx.createGain();
      gain.gain.value = 0.05;

      // 调制
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.2;
      lfoGain.gain.value = 0.03;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      lfo.start();

      source.connect(gain);
      gain.connect(ctx.destination);
      source.start();
      this.ambientNodes = [source, gain, lfo, lfoGain];
    }
  }

  private createRainAmbient(ctx: AudioContext): void {
    // 多层噪声模拟雨声
    const nodes: AudioNode[] = [];

    for (let layer = 0; layer < 3; layer++) {
      const bufferSize = ctx.sampleRate * 1;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.15;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 800 + layer * 400;
      filter.Q.value = 0.5;

      const gain = ctx.createGain();
      gain.gain.value = 0.02 + layer * 0.01;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();
      nodes.push(source, filter, gain);
    }

    this.ambientNodes = nodes;
  }

  stopAmbient(): void {
    for (const node of this.ambientNodes) {
      try {
        if (node instanceof AudioScheduledSourceNode) {
          node.stop();
        }
      } catch { /* already stopped */ }
    }
    this.ambientNodes = [];
  }

  // ─── 音效 ───

  play(effect: SoundEffect): void {
    if (!this.enabled) return;

    const ctx = this.getCtx();

    switch (effect) {
      case 'clue_found':
        // 轻柔的提示音
        this.playTone(ctx, 880, 0.08, 'sine', 0.15);
        break;

      case 'key_discovery':
        // 低音弦响
        this.playTone(ctx, 220, 0.3, 'triangle', 0.25);
        setTimeout(() => this.playTone(ctx, 330, 0.2, 'triangle', 0.15), 150);
        break;

      case 'contradiction':
        // 短促的刺耳音
        this.playTone(ctx, 660, 0.1, 'square', 0.08, true);
        break;

      case 'accusation':
        // 鼓点
        this.playNoise(ctx, 0.08, 0.2);
        break;

      case 'correct':
        // 大三和弦上行
        this.playTone(ctx, 523, 0.12, 'sine', 0.2);
        setTimeout(() => this.playTone(ctx, 659, 0.12, 'sine', 0.2), 100);
        setTimeout(() => this.playTone(ctx, 784, 0.2, 'sine', 0.2), 200);
        break;

      case 'wrong':
        // 小二度不和谐
        this.playTone(ctx, 440, 0.15, 'sawtooth', 0.08, true);
        setTimeout(() => this.playTone(ctx, 415, 0.2, 'sawtooth', 0.08, true), 80);
        break;

      case 'page_turn':
        // 轻微的咔嚓
        this.playNoise(ctx, 0.03, 0.1);
        break;

      case 'door_close':
        // 低频闷响
        this.playNoise(ctx, 0.15, 0.3);
        this.playTone(ctx, 80, 0.2, 'sine', 0.3);
        break;

      case 'ambient_rain':
      case 'ambient_hum':
      case 'ambient_wind':
        // 由 playAmbient 处理
        break;
    }
  }

  private playTone(
    ctx: AudioContext,
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume: number = 0.15,
    fastDecay = false,
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + (fastDecay ? duration * 0.5 : duration),
    );
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  }

  private playNoise(ctx: AudioContext, duration: number, volume: number = 0.15): void {
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * volume;
    }
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(ctx.currentTime);
  }
}

// 单例
export const soundEngine = new SoundEngine();