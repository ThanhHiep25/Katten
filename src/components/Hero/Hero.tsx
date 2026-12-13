import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/useLanguage';
import { MagicRings } from './MagicRings';

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  destroy: () => void;
}

interface YTEvent {
  data: number;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: () => void;
        onStateChange?: (event: YTEvent) => void;
        onError?: () => void;
      };
    },
  ) => YTPlayer;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const YOUTUBE_TRACK_ID = 'S2MznNp39EE';
const LOCAL_AUDIO_PATH = '/audio/preview.mp3';

export type TuningModeId = 'flat' | 'warm' | 'stage';

interface HeroProps {
  tuningMode: TuningModeId;
  onChangeTuningMode: (mode: TuningModeId) => void;
}

const HERO_MODES: { id: TuningModeId; en: string; vi: string }[] = [
  { id: 'flat', en: 'Flat', vi: 'Phẳng' },
  { id: 'warm', en: 'Warm', vi: 'Âm ấm' },
  { id: 'stage', en: 'Stage', vi: 'Mở rộng' },
];

const EQ_PRESETS: Record<
  TuningModeId,
  { lowFreq: number; lowGain: number; highFreq: number; highGain: number }
> = {
  flat: { lowFreq: 160, lowGain: 0, highFreq: 6000, highGain: 0 },
  warm: { lowFreq: 160, lowGain: 4.5, highFreq: 6000, highGain: -3.2 },
  stage: { lowFreq: 120, lowGain: -1.2, highFreq: 8000, highGain: 3.8 },
};

export function Hero({ tuningMode, onChangeTuningMode }: HeroProps) {
  const { locale } = useLanguage();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const ytHostRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayer | null>(null);
  const ytReadyRef = useRef(false);
  const ytFailedRef = useRef(false);

  const localAudioRef = useRef<HTMLAudioElement | null>(null);
  const localAudioFailedRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lowShelfRef = useRef<BiquadFilterNode | null>(null);
  const highShelfRef = useRef<BiquadFilterNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrollY(Math.min(window.scrollY, 500));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const ctx = audioCtxRef.current;
    const low = lowShelfRef.current;
    const high = highShelfRef.current;
    if (!ctx || !low || !high) return;

    const preset = EQ_PRESETS[tuningMode];
    const now = ctx.currentTime;
    low.frequency.setTargetAtTime(preset.lowFreq, now, 0.08);
    low.gain.setTargetAtTime(preset.lowGain, now, 0.08);
    high.frequency.setTargetAtTime(preset.highFreq, now, 0.08);
    high.gain.setTargetAtTime(preset.highGain, now, 0.08);
  }, [tuningMode]);

  useEffect(() => {
    return () => {
      ytPlayerRef.current?.destroy();
      localAudioRef.current?.pause();
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const ensureAudioGraph = () => {
    const AudioCtx = window.AudioContext;
    if (!AudioCtx) return null;

    if (!audioCtxRef.current) {
      const ctx = new AudioCtx();
      const low = ctx.createBiquadFilter();
      low.type = 'lowshelf';
      const high = ctx.createBiquadFilter();
      high.type = 'highshelf';

      const preset = EQ_PRESETS[tuningMode];
      low.frequency.value = preset.lowFreq;
      low.gain.value = preset.lowGain;
      high.frequency.value = preset.highFreq;
      high.gain.value = preset.highGain;

      low.connect(high);
      high.connect(ctx.destination);

      audioCtxRef.current = ctx;
      lowShelfRef.current = low;
      highShelfRef.current = high;
    }

    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }

    return {
      ctx: audioCtxRef.current,
      input: lowShelfRef.current!,
    };
  };

  const toggleFallbackChord = (play: boolean) => {
    if (!play) {
      if (masterGainRef.current && audioCtxRef.current) {
        masterGainRef.current.gain.setTargetAtTime(
          0.0001,
          audioCtxRef.current.currentTime,
          0.2,
        );
      }
      setAudioPlaying(false);
      return;
    }

    const graph = ensureAudioGraph();
    if (!graph) return;

    if (!masterGainRef.current) {
      const master = graph.ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(graph.input);

      const freqs = [110, 164.81, 246.94, 277.18];
      freqs.forEach((freq, idx) => {
        const osc = graph.ctx.createOscillator();
        const filter = graph.ctx.createBiquadFilter();
        const oscGain = graph.ctx.createGain();

        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        filter.type = 'lowpass';
        filter.frequency.value = 620;
        oscGain.gain.value = idx === 0 ? 0.14 : 0.05;

        osc.connect(filter);
        filter.connect(oscGain);
        oscGain.connect(master);
        osc.start();
      });

      masterGainRef.current = master;
    }

    masterGainRef.current.gain.setTargetAtTime(0.16, graph.ctx.currentTime, 0.35);
    setAudioPlaying(true);
  };

  const initAndPlayYouTube = () => {
    const mountPlayer = () => {
      if (!ytHostRef.current || !window.YT?.Player || ytPlayerRef.current) {
        return;
      }

      ytPlayerRef.current = new window.YT.Player(ytHostRef.current, {
        videoId: YOUTUBE_TRACK_ID,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          playsinline: 1,
          loop: 1,
          playlist: YOUTUBE_TRACK_ID,
        },
        events: {
          onReady: () => {
            ytReadyRef.current = true;
            ytPlayerRef.current?.playVideo();
            setAudioPlaying(true);
          },
          onStateChange: (event) => {
            if (event.data === 1) {
              setAudioPlaying(true);
            } else if (event.data === 2 || event.data === 0) {
              setAudioPlaying(false);
            }
          },
          onError: () => {
            ytFailedRef.current = true;
            toggleFallbackChord(true);
          },
        },
      });
    };

    if (window.YT?.Player) {
      mountPlayer();
      return;
    }

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      mountPlayer();
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    }
  };

  const playLocalAudio = async (): Promise<boolean> => {
    if (localAudioFailedRef.current) return false;

    try {
      if (!localAudioRef.current) {
        const res = await fetch(LOCAL_AUDIO_PATH, { method: 'HEAD' });
        const contentType = res.headers.get('content-type') ?? '';
        if (!res.ok || contentType.includes('text/html')) {
          localAudioFailedRef.current = true;
          return false;
        }

        const audio = new Audio(LOCAL_AUDIO_PATH);
        audio.loop = true;
        audio.crossOrigin = 'anonymous';

        const graph = ensureAudioGraph();
        if (graph) {
          const source = graph.ctx.createMediaElementSource(audio);
          source.connect(graph.input);
        }

        localAudioRef.current = audio;
      }

      if (audioCtxRef.current?.state === 'suspended') {
        await audioCtxRef.current.resume();
      }
      await localAudioRef.current.play();
      setAudioPlaying(true);
      return true;
    } catch {
      localAudioFailedRef.current = true;
      return false;
    }
  };

  const toggleAcousticPreview = () => {
    if (audioPlaying) {
      if (localAudioRef.current && !localAudioRef.current.paused) {
        localAudioRef.current.pause();
        setAudioPlaying(false);
        return;
      }
      if (!ytFailedRef.current && ytReadyRef.current && ytPlayerRef.current) {
        ytPlayerRef.current.pauseVideo();
        setAudioPlaying(false);
        return;
      }
      toggleFallbackChord(false);
      return;
    }

    void playLocalAudio().then((ok) => {
      if (ok) return;
      if (ytFailedRef.current) {
        toggleFallbackChord(true);
        return;
      }
      if (ytReadyRef.current && ytPlayerRef.current) {
        ytPlayerRef.current.playVideo();
        setAudioPlaying(true);
        return;
      }
      initAndPlayYouTube();
    });
  };

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x, y });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const scrollProgress = Math.min(scrollY / 420, 1);

  return (
    <section
      id="hero"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden bg-[#F5F2EB] pt-4 pb-8 md:pb-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] h-px w-px overflow-hidden opacity-0"
      >
        <div ref={ytHostRef} />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              'radial-gradient(#141414 0.7px, transparent 0.7px)',
            backgroundSize: '14px 14px',
          }}
        />
        <MagicRings
          ringCount={audioPlaying ? 7 : tuningMode === 'stage' ? 6 : 5}
          speed={
            audioPlaying
              ? 0.42
              : tuningMode === 'stage'
                ? 0.3
                : tuningMode === 'warm'
                  ? 0.18
                  : 0.24
          }
          baseColor={tuningMode === 'warm' ? '#5C3A21' : '#4B3626'}
          accentColor="#B89B72"
          maxOpacity={audioPlaying ? 0.34 : 0.22}
        />
      </div>

      <div className="katten-container relative z-10 flex min-h-[calc(100svh-76px)] flex-col justify-between">
        <div className="relative grid flex-1 place-items-center py-6">
          <div
            className="animate-hero-ring pointer-events-none relative col-start-1 row-start-1 flex h-[min(640px,86vw)] w-[min(640px,86vw)] items-center justify-center rounded-full border border-[#141414]/10 transition-opacity duration-200"
            style={{ opacity: 1 - scrollProgress * 0.65 }}
            aria-hidden="true"
          >
            <div className="h-[78%] w-[78%] rounded-full border border-dashed border-[#141414]/10" />
            <span className="absolute -top-1.5 h-3 w-px bg-[#141414]/25" />
            <span className="absolute -bottom-1.5 h-3 w-px bg-[#141414]/25" />
            <span className="absolute -left-1.5 h-px w-3 bg-[#141414]/25" />
            <span className="absolute -right-1.5 h-px w-3 bg-[#141414]/25" />
          </div>

          <h1
            className="animate-hero-fade-up relative z-1 col-start-1 row-start-1 m-0 flex select-none flex-col items-center text-center font-sans text-[clamp(80px,15.5vw,210px)] font-extrabold leading-[0.84] tracking-[-0.04em] text-[#141414]/[0.06] transition-transform duration-300 ease-out"
            style={{
              opacity: 1 - scrollProgress * 0.7,
              transform: `translate3d(${offset.x * -18}px, ${offset.y * -14 + scrollY * 0.14}px, 0)`,
            }}
            aria-label="Crafted Sound"
          >
            <span>CRAFTED</span>
            <span>SOUND</span>
          </h1>
        </div>

        <div className="relative z-30 flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="#craft"
              className="group inline-flex items-center gap-2 rounded-full border border-[#141414]/12 px-4 py-2 font-sans text-xs font-medium text-[#5E5B54] transition-colors duration-200 hover:border-[#141414]/30 hover:text-[#141414]"
            >
              <span>
                {locale === 'vi' ? 'Cuộn để khám phá' : 'Scroll to explore'}
              </span>
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-y-0.5"
              >
                ↓
              </span>
            </a>

            <button
              type="button"
              onClick={toggleAcousticPreview}
              aria-pressed={audioPlaying}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 font-sans text-xs font-medium transition-all duration-200 ${
                audioPlaying
                  ? 'bg-[#141414] text-[#F5F2EB]'
                  : 'bg-[#EAE4D7]/80 text-[#5E5B54] hover:bg-[#EAE4D7] hover:text-[#141414]'
              }`}
            >
              <span className="flex h-3 items-end gap-0.5" aria-hidden="true">
                <span
                  className={`w-0.5 rounded-full bg-current transition-all ${
                    audioPlaying ? 'h-3 animate-pulse' : 'h-1.5'
                  }`}
                />
                <span
                  className={`w-0.5 rounded-full bg-current transition-all ${
                    audioPlaying ? 'h-2 animate-pulse' : 'h-2.5'
                  }`}
                />
                <span
                  className={`w-0.5 rounded-full bg-current transition-all ${
                    audioPlaying ? 'h-3 animate-pulse' : 'h-1.5'
                  }`}
                />
              </span>
              <span>
                {audioPlaying
                  ? locale === 'vi'
                    ? 'Dừng âm sắc'
                    : 'Stop acoustic'
                  : locale === 'vi'
                    ? 'Nghe thử âm sắc'
                    : 'Acoustic preview'}
              </span>
            </button>

            <div
              role="tablist"
              aria-label="Acoustic tuning mode"
              className="inline-flex items-center gap-0.5 rounded-full border border-[#141414]/12 bg-[#EAE4D7]/70 p-1"
            >
              {HERO_MODES.map((m) => {
                const active = m.id === tuningMode;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onChangeTuningMode(m.id)}
                    className={`cursor-pointer rounded-full px-3 py-1 font-sans text-[11px] font-medium transition-all duration-200 ${
                      active
                        ? 'bg-[#141414] text-[#F5F2EB]'
                        : 'text-[#5E5B54] hover:text-[#141414]'
                    }`}
                  >
                    {locale === 'vi' ? m.vi : m.en}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="font-sans text-xs font-medium tracking-[0.02em] text-[#5E5B54]">
              {locale === 'vi'
                ? 'Nhôm 6061-T6 • Vải Cotton-Linen • 310g'
                : '6061-T6 Aluminum • Cotton-Linen Canvas • 310g'}
            </span>
            <a
              href="#configurator"
              className="group hidden items-center gap-1.5 font-sans text-xs font-semibold text-[#141414] transition-opacity hover:opacity-75 sm:inline-flex"
            >
              <span>
                {locale === 'vi' ? 'Tùy chỉnh mẫu' : 'Configure yours'}
              </span>
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              >
                →
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
