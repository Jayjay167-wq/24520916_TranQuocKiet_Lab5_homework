import { useEffect, useRef, useState } from 'react';
import TelemetryTicker from './TelemetryTicker.jsx';
import RecoilTelemetryHud from './RecoilTelemetryHud.jsx';
import AppealSignButton from './AppealSignButton.jsx';
import { DEFAULT_ZONE } from '../lib/telemetry.js';
import { endorseReel } from '../lib/api.js';
import { useAuthUser } from '../hooks/useAuthUser.js';
import { Pause, Play, ThumbsUp, Volume2, VolumeX } from 'lucide-react';
import styles from './Reels.module.css';

export default function ReelCard({ reel }) {
  const user = useAuthUser();
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [count, setCount] = useState(reel.endorsements);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [zone, setZone] = useState(DEFAULT_ZONE);
  const ctrlRef = useRef(null);

  // Hủy request đang bay khi unmount
  useEffect(() => () => ctrlRef.current?.abort(), []);

  useEffect(() => {
    const video = videoRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!video) return;
        if (entry.isIntersecting) {
          video.play().catch(() => {
            // Autoplay có tiếng bị chặn → chuyển muted rồi phát lại
            video.muted = true;
            setMuted(true);
            video.play().catch(() => {});
          });
        } else {
          video.pause();
        }
      },
      // root = feed (scroll container) → tỉ lệ tính theo khung reels, không bị header che
      { root: containerRef.current?.parentElement ?? null, threshold: 0.75 },
    );
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const toggleMute = () => {
    const next = !muted;
    videoRef.current.muted = next;
    setMuted(next);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const handleEndorse = async () => {
    if (pending) return;
    if (!user) {
      setError('Đăng nhập (tab Chat) để ủng hộ kháng nghị.');
      return;
    }
    const ctrl = new AbortController();
    ctrlRef.current = ctrl;
    setPending(true);
    setError(null);
    try {
      const token = await user.getIdToken();
      const updated = await endorseReel(reel._id, token, ctrl.signal);
      setCount(updated.endorsements); // lấy số từ server, không tự +1
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.status === 401 ? 'Phiên đăng nhập hết hạn, đăng nhập lại.' : 'Gửi ủng hộ thất bại, thử lại.');
    } finally {
      if (!ctrl.signal.aborted) setPending(false);
    }
  };

  return (
    <article ref={containerRef} className={styles.card} aria-label={reel.title}>
      <video
        ref={videoRef}
        className={styles.video}
        src={reel.videoUrl}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setVideoFailed(true)}
      >
        {/* Clip handcam không có lời thoại — track mô tả để đạt yêu cầu caption (a11y) */}
        <track kind="captions" src="/captions/handcam-vi.vtt" srcLang="vi" label="Tiếng Việt" default />
      </video>
      {videoFailed && (
        <p className={styles.fallback} role="status">Không phát được video (link hỏng hoặc trình duyệt không hỗ trợ MP4/H.264).</p>
      )}

      <RecoilTelemetryHud telemetry={reel} zone={zone} onZoneChange={setZone} />

      <div className={styles.controls}>
        <button type="button" className={styles.btn} aria-label="Phát reel" aria-pressed={playing} onClick={togglePlay}>
          {playing ? <Pause aria-hidden="true" size={22} /> : <Play aria-hidden="true" size={22} />}
        </button>
        <button type="button" className={styles.btn} aria-label="Tắt tiếng" aria-pressed={muted} onClick={toggleMute}>
          {muted ? <VolumeX aria-hidden="true" size={22} /> : <Volume2 aria-hidden="true" size={22} />}
        </button>
        <button
          type="button"
          className={`${styles.btn} ${styles.endorse}`}
          aria-label={`Ủng hộ kháng nghị, hiện có ${count} lượt`}
          aria-disabled={pending}
          onClick={handleEndorse}
        >
          <ThumbsUp aria-hidden="true" size={20} />
          <span className={styles.count} aria-hidden="true">{count}</span>
        </button>
        <AppealSignButton reelId={reel._id} initialCount={reel.appealSignatures ?? 0} />
      </div>

      <div className={styles.overlay}>
        <h3 className={styles.title}>{reel.title}</h3>
        <TelemetryTicker fps={reel.fps} verticalRecoilDeg={reel.verticalRecoilDeg} />
        <p className={styles.error} role="alert">{error}</p>
      </div>
    </article>
  );
}
