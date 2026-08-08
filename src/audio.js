const FILES = { music:'mystery-theme.mp3', page:'page-turn.mp3', stamp:'stamp.mp3', clue:'clue-found.mp3', correct:'correct.mp3', wrong:'wrong.mp3', solved:'case-solved.mp3', codeWheelClick:'code-wheel-click.mp3' };

export class AudioManager {
  constructor(settings) {
    this.settings = settings; this.cache = new Map(); this.started = false; this.fade = null; this.lastPlayed = new Map();
    document.addEventListener('visibilitychange', () => this.fadeMusic(document.hidden ? 0 : this.settings.enabled ? this.settings.volume : 0, 350));
  }
  make(name) {
    if (!FILES[name]) return null;
    if (!this.cache.has(name)) {
      const a = new Audio(`./audio/${FILES[name]}`); a.preload = 'none'; a.addEventListener('error', () => this.cache.set(name, null), { once:true }); this.cache.set(name, a);
    }
    return this.cache.get(name);
  }
  unlock() { this.started = true; if (this.settings.enabled) this.playMusic(); }
  play(name) { if (!this.started || !this.settings.enabled) return; const now=performance.now(),minimumGap=name==='codeWheelClick'?75:0,last=this.lastPlayed.get(name);if(minimumGap&&last!=null&&now-last<minimumGap)return;this.lastPlayed.set(name,now);const a = this.make(name); if (!a) return; try { a.pause(); a.currentTime = 0; a.volume = this.settings.volume; void a.play().catch(() => {}); } catch {} }
  playMusic() { if (!this.started) return; const a = this.make('music'); if (!a) return; a.loop = true; a.volume = 0; void a.play().then(() => this.fadeMusic(this.settings.volume, 700)).catch(() => {}); }
  fadeMusic(target, duration=300) {
    const a = this.cache.get('music'); if (!a) return; clearInterval(this.fade); const from=a.volume, steps=12; let n=0;
    this.fade=setInterval(() => { n++; a.volume=Math.max(0,Math.min(1,from+(target-from)*n/steps)); if(n>=steps){clearInterval(this.fade); if(target===0) a.pause();}}, duration/steps);
  }
  update(settings) { this.settings=settings; if(settings.enabled){this.playMusic(); this.fadeMusic(settings.volume);} else this.fadeMusic(0); }
  suspend() { clearInterval(this.fade); for (const audio of this.cache.values()) { if (audio) { try { audio.pause(); audio.currentTime=0; } catch {} } } this.started=false; }
}
