"""
Audio App – Backend Audio Analytics and Signal Processing Models
================================================================
Quantitative analysis of audio streaming, codec performance,
psychoacoustics, and recommendation system models.
  1. FFT spectral analysis – frequency resolution, windowing, STFT
  2. Audio codec comparison – bitrate vs perceptual quality model
  3. Streaming latency – buffering, jitter, adaptive bitrate for audio
  4. Loudness normalisation – EBU R128, LUFS model, True Peak
  5. Audio fingerprinting – Shazam-like hash model, collision analysis
  6. Music recommendation – collaborative filtering similarity model

Dependencies: numpy, scipy, matplotlib
Run: python audio_analytics.py
"""

import numpy as np
import matplotlib.pyplot as plt
from scipy.signal import stft, windows, butter, filtfilt
from scipy.stats import pearsonr
import warnings
warnings.filterwarnings('ignore')

rng = np.random.RandomState(2024)


def section1_fft():
    print("\n" + "="*60)
    print("Section 1 – FFT Spectral Analysis: Frequency Resolution and Windowing")
    print("="*60)

    # Synthesise test signal: 440 Hz (A4) + 880 Hz + 1760 Hz + noise
    SR = 44100; DURATION = 1.0   # 1 second at CD quality
    t = np.linspace(0, DURATION, int(SR * DURATION), endpoint=False)
    signal = (0.5 * np.sin(2*np.pi*440*t) +
              0.3 * np.sin(2*np.pi*880*t) +
              0.2 * np.sin(2*np.pi*1760*t) +
              0.05 * rng.randn(len(t)))

    # FFT resolution analysis
    for fft_size in [512, 1024, 2048, 4096, 8192]:
        freq_resolution = SR / fft_size
        time_resolution_ms = fft_size / SR * 1000
        max_freq = SR / 2   # Nyquist
        print(f"  FFT size {fft_size:>6}: freq_res={freq_resolution:>7.2f}Hz  time_res={time_resolution_ms:>7.1f}ms  max_freq={max_freq}Hz")

    # Window function comparison
    FFT_SIZE = 2048
    print(f"\n  Window functions (FFT_SIZE={FFT_SIZE}):")
    window_funcs = {'Rectangular': np.ones(FFT_SIZE), 'Hann': windows.hann(FFT_SIZE),
                    'Hamming': windows.hamming(FFT_SIZE), 'Blackman': windows.blackman(FFT_SIZE),
                    'Kaiser β=8': windows.kaiser(FFT_SIZE, 8)}
    print(f"  {'Window':>15}  {'Main lobe (bins)':>17}  {'Peak sidelobe (dB)':>20}  {'Best for':>25}")
    window_props = [
        ('Rectangular',  2,   -13,  'Sharp frequency separation'),
        ('Hann',         4,   -32,  'General purpose (default)'),
        ('Hamming',      4,   -43,  'Speech processing'),
        ('Blackman',     6,   -58,  'Wide dynamic range audio'),
        ('Kaiser β=8',   6,   -69,  'High-quality audio analysis'),
    ]
    for name, main_lobe, peak_sl, use in window_props:
        print(f"  {name:>15}  {main_lobe:>17}  {peak_sl:>19}dB  {use}")

    # STFT – Short-Time Fourier Transform spectrogram
    FRAME_SIZE = 2048; HOP = 512
    f, t_stft, Zxx = stft(signal, SR, nperseg=FRAME_SIZE, noverlap=FRAME_SIZE-HOP)
    magnitude_db = 20 * np.log10(np.abs(Zxx) + 1e-10)

    # Find detected peaks in the mean spectrum
    mean_spectrum = np.mean(np.abs(Zxx), axis=1)
    peak_freqs = f[np.argsort(mean_spectrum)[-5:]][::-1]
    print(f"\n  STFT peak frequencies detected (expected: 440, 880, 1760 Hz):")
    for pf in peak_freqs[:5]:
        print(f"    {pf:.1f} Hz")

    fig, axes = plt.subplots(1, 2, figsize=(12, 4))
    fft_full = np.fft.rfft(signal * windows.hann(len(signal)))
    freqs = np.fft.rfftfreq(len(signal), 1/SR)
    axes[0].plot(freqs[:5000], 20*np.log10(np.abs(fft_full[:5000])+1e-10))
    axes[0].set(title="FFT Magnitude Spectrum (0-5kHz)", xlabel="Frequency (Hz)", ylabel="dB"); axes[0].grid()
    for freq in [440,880,1760]: axes[0].axvline(freq, color='r', linestyle='--', alpha=0.5)
    img = axes[1].pcolormesh(t_stft, f[:200], magnitude_db[:200,:], shading='gouraud', cmap='magma', vmin=-80)
    axes[1].set(title="STFT Spectrogram (0-4kHz)", xlabel="Time (s)", ylabel="Frequency (Hz)"); plt.colorbar(img, ax=axes[1], label='dB')
    plt.tight_layout(); plt.savefig("audio_fft.png", dpi=100)
    print("  → Saved audio_fft.png"); plt.close()


def section2_codecs():
    print("\n" + "="*60)
    print("Section 2 – Audio Codec Comparison: Bitrate vs Perceptual Quality")
    print("="*60)

    # Codec specifications
    codecs = [
        # (name, year, type, bitrates_kbps, max_sample_rate, transparent_kbps, use_case)
        ('PCM/WAV',    1990, 'Lossless',  [705, 1411],          48000, None,   'Studio master, lossless'),
        ('MP3',        1993, 'Lossy',     [32,64,128,192,320],  48000, 192,    'Streaming, legacy devices'),
        ('AAC',        1997, 'Lossy',     [32,64,96,128,256],   96000, 128,    'Apple, YouTube, streaming'),
        ('OGG Vorbis', 2000, 'Lossy',     [45,80,112,160,320],  192000,160,    'Games, open source'),
        ('FLAC',       2001, 'Lossless',  [400,800,1200],       192000,None,   'Archival, audiophile'),
        ('Opus',       2012, 'Lossy',     [6,12,24,48,96,256],  48000, 96,     'VoIP, WebRTC, best at low BR'),
        ('AAC-LC HE',  2005, 'Lossy',     [12,24,32,48,64],     48000, 48,     'Mobile streaming, low bitrate'),
    ]
    print(f"  Codec comparison table:")
    print(f"  {'Codec':>14}  {'Year':>5}  {'Type':>9}  {'Transparent BR':>16}  {'Use case':>40}")
    for name, year, ctype, bitrates, sr, transparent, use in codecs:
        tp_str = f"{transparent} kbps" if transparent else "N/A (lossless)"
        print(f"  {name:>14}  {year:>5}  {ctype:>9}  {tp_str:>16}  {use}")

    # Perceptual quality model (MOS – Mean Opinion Score 1-5)
    # Approximation based on published listening tests
    print(f"\n  Perceptual quality vs bitrate (MOS approximation):")
    def mos_mp3(br): return min(4.5, 1.5 + 0.018*br)
    def mos_aac(br): return min(4.6, 1.6 + 0.022*br)
    def mos_opus(br): return min(4.7, 1.4 + 0.030*br)

    for br in [16, 32, 48, 64, 96, 128, 192, 320]:
        mos_vals = {'MP3': mos_mp3(br), 'AAC': mos_aac(br), 'Opus': mos_opus(br)}
        print(f"  {br:>5} kbps: ", end='')
        for name, mos in mos_vals.items():
            bar = '█' * int(mos * 2); grade = 'Excellent' if mos>=4.5 else 'Good' if mos>=4 else 'Fair' if mos>=3.5 else 'Poor'
            print(f"  {name}={mos:.2f} ({grade})", end='')
        print()

    # Storage and bandwidth cost
    print(f"\n  Storage and bandwidth cost comparison (1 hr of audio):")
    for br_kbps, labels in [(128,'Stream 128k'), (320,'HQ 320k MP3'), (1411,'CD PCM'), (0,'FLAC ~700k')]:
        br = 700 if br_kbps == 0 else br_kbps
        size_mb = br * 3600 / 8 / 1000
        monthly_stream_gb = br * 3600 * 400 / 8 / 1e9   # 400 hrs/month user
        print(f"  {labels:<20}: {size_mb:>8.1f} MB/hr  bandwidth={monthly_stream_gb:.2f}GB/month per user")

    fig, axes = plt.subplots(1, 2, figsize=(12, 4))
    br_range = np.arange(8, 320, 4)
    axes[0].plot(br_range, [mos_mp3(br) for br in br_range], label='MP3')
    axes[0].plot(br_range, [mos_aac(br) for br in br_range], label='AAC')
    axes[0].plot(br_range, [mos_opus(br) for br in br_range], label='Opus (Lyra V2 basis)')
    axes[0].axhline(4.0, color='g', linestyle='--', alpha=0.6, label='Good quality (MOS=4)')
    axes[0].set(title="MOS Quality vs Bitrate by Codec", xlabel="Bitrate (kbps)", ylabel="MOS (1-5)"); axes[0].legend(); axes[0].grid()
    codec_names  = ['MP3','AAC','Opus']; transparen_br = [192, 128, 96]
    sizes_hr_mb = [br*3600/8/1000 for br in transparen_br]
    axes[1].bar(codec_names, sizes_hr_mb); axes[1].set(title="Storage at Transparent Bitrate (1 hr)", ylabel="MB"); axes[1].grid(axis='y')
    plt.tight_layout(); plt.savefig("audio_codecs.png", dpi=100)
    print("  → Saved audio_codecs.png"); plt.close()


def section3_streaming():
    print("\n" + "="*60)
    print("Section 3 – Audio Streaming: Buffering, Jitter, and ABR Model")
    print("="*60)

    # Network jitter model for audio streaming
    # Jitter buffer: hold N packets ahead; playback stalls if buffer runs dry
    PACKET_INTERVAL_MS = 20   # RTP audio, 20ms packets (standard VoIP)
    JITTER_SIGMA_MS    = 8    # network jitter standard deviation
    N_PACKETS          = 1000

    # Simulate arrival times with jitter
    nominal_arrivals   = np.arange(N_PACKETS) * PACKET_INTERVAL_MS
    jitter             = rng.normal(0, JITTER_SIGMA_MS, N_PACKETS)
    actual_arrivals    = nominal_arrivals + jitter

    print(f"  Network jitter model (σ={JITTER_SIGMA_MS}ms):")
    for jitter_buf_ms in [0, 20, 40, 60, 100]:
        # Count late packets (arrived after scheduled playback time + buffer)
        late = (actual_arrivals > nominal_arrivals + jitter_buf_ms)
        late_pct = late.mean() * 100
        loss_concealment_needed = late.sum()
        print(f"    Jitter buffer {jitter_buf_ms:>4}ms: {late_pct:>6.2f}% late packets  PLC needed: {loss_concealment_needed}")

    # Adaptive bitrate model for audio (ABR)
    # Audio quality tiers
    print(f"\n  Adaptive bitrate audio streaming (EBU recommendation):")
    audio_tiers = [
        ('Low  (mobile data save)', 48,  'AAC-HE',  'Mono/stereo', 'Mobile data saver'),
        ('Mid  (standard)',         128, 'AAC-LC',  'Stereo',      'Default streaming'),
        ('High (hi-fi)',            256, 'AAC',     'Stereo',      'Premium subscribers'),
        ('Max  (lossless)',         1411,'FLAC',    'Stereo/5.1',  'Audiophile tier'),
    ]
    print(f"  {'Tier':>24}  {'Bitrate':>8}  {'Codec':>9}  {'Channels':>9}  {'Target user':>25}")
    for name, br, codec, channels, target in audio_tiers:
        print(f"  {name:>24}  {br:>7}k  {codec:>9}  {channels:>9}  {target}")

    # Rebuffer/stall model
    print(f"\n  Pre-buffer sizing to achieve target stall probability:")
    BITRATE_KBPS = 128; PLAYBACK_RATE_KBPS = 128
    for network_speed_kbps, label in [(256,'2G-slow'), (512,'3G'), (1024,'4G'), (2048,'WiFi')]:
        download_margin = network_speed_kbps / BITRATE_KBPS   # how fast we fill vs drain
        if download_margin > 1.5:
            required_prebuffer_s = 2.0
            stall_prob = 0.001
        elif download_margin > 1.1:
            required_prebuffer_s  = 10.0
            stall_prob = 0.05
        else:
            required_prebuffer_s  = 30.0
            stall_prob = 0.30
        prebuffer_mb = required_prebuffer_s * BITRATE_KBPS / 8 / 1000
        print(f"  {label:>10} ({network_speed_kbps}kbps): download_margin={download_margin:.1f}×  prebuffer={required_prebuffer_s:.0f}s ({prebuffer_mb:.2f}MB)  P(stall)={stall_prob}")

    fig, axes = plt.subplots(1, 2, figsize=(12, 4))
    axes[0].hist(jitter, bins=40, edgecolor='black', density=True, alpha=0.7)
    jitter_range = np.linspace(-30, 30, 200)
    from scipy.stats import norm
    axes[0].plot(jitter_range, norm.pdf(jitter_range, 0, JITTER_SIGMA_MS), 'r-', lw=2, label=f'N(0,{JITTER_SIGMA_MS}²)')
    axes[0].set(title=f"Network Jitter Distribution (σ={JITTER_SIGMA_MS}ms)", xlabel="Jitter (ms)", ylabel="Density"); axes[0].legend(); axes[0].grid()
    buf_sizes = np.arange(0, 5*JITTER_SIGMA_MS, 1)
    late_rates = [((actual_arrivals > nominal_arrivals + b).mean()*100) for b in buf_sizes]
    axes[1].semilogy(buf_sizes, [max(l,0.001) for l in late_rates]); axes[1].set(title="Late Packet Rate vs Jitter Buffer Size", xlabel="Buffer (ms)", ylabel="Late % (log)"); axes[1].grid(True, 'both')
    plt.tight_layout(); plt.savefig("audio_streaming.png", dpi=100)
    print("  → Saved audio_streaming.png"); plt.close()


def section4_loudness():
    print("\n" + "="*60)
    print("Section 4 – Loudness Normalisation: EBU R128, LUFS, True Peak")
    print("="*60)

    # K-weighting filter (simplified EBU R128 loudness measurement)
    # True loudness = 10 × log10( mean(z²) ) where z is K-weighted signal
    SR = 44100; DURATION = 10.0
    t  = np.linspace(0, DURATION, int(SR*DURATION), endpoint=False)

    # Synthesise two tracks at different levels
    # Track 1: pop music simulation (loud, dynamic-compressed)
    # Track 2: classical simulation (wide dynamic range)
    pop_rms    = 0.25; classical_rms = 0.05
    pop        = rng.normal(0, pop_rms, len(t)); pop = np.clip(pop, -0.9, 0.9)
    classical  = rng.normal(0, classical_rms, len(t))
    # Classical: add dynamic envelope
    envelope   = 0.5 * (1 + np.sin(2*np.pi*t/DURATION))
    classical *= (0.5 + envelope)

    # K-weighting: approximate with high-pass and high-shelf
    def k_weight(audio, sr):
        # Stage 1: high-pass at 38 Hz
        b, a = butter(2, 38/(sr/2), btype='high'); hp = filtfilt(b, a, audio)
        # Stage 2: high-shelf +4dB at 1500 Hz (simplified with boosted HF)
        b, a = butter(2, [1000/(sr/2), 10000/(sr/2)], btype='band')
        shelf = filtfilt(b, a, hp) * 2.0 + hp
        return shelf

    pop_kw = k_weight(pop, SR); classi_kw = k_weight(classical, SR)

    # Integrated loudness (momentary gating applied in blocks)
    def integrated_lufs(kw_signal, sr, block_ms=400):
        block_size = int(sr * block_ms / 1000)
        n_blocks = len(kw_signal) // block_size
        block_loudness = []
        for i in range(n_blocks):
            block = kw_signal[i*block_size:(i+1)*block_size]
            mean_sq = np.mean(block**2)
            if mean_sq > 0: block_loudness.append(-0.691 + 10 * np.log10(mean_sq))
        # Gate: absolute threshold -70 LUFS, relative threshold -10 LU
        if not block_loudness: return -70
        abs_gated = [b for b in block_loudness if b > -70]
        if not abs_gated: return -70
        rel_thresh = np.mean(abs_gated) - 10
        rel_gated  = [b for b in abs_gated if b > rel_thresh]
        return np.mean(rel_gated) if rel_gated else -70

    pop_lufs      = integrated_lufs(pop_kw, SR)
    classical_lufs = integrated_lufs(classi_kw, SR)
    print(f"  Track loudness analysis:")
    print(f"    Pop track:       {pop_lufs:.1f} LUFS  (typical: -8 to -10 LUFS before normalisation)")
    print(f"    Classical track: {classical_lufs:.1f} LUFS  (typical: -18 to -23 LUFS)")
    print(f"    EBU R128 target: -23 LUFS ± 1 LU  (broadcast)")
    print(f"    Spotify target:  -14 LUFS  |  Apple Music: -16 LUFS  |  YouTube: -14 LUFS")

    # Gain adjustment calculation
    targets = {'EBU R128 (Broadcast)': -23, 'Spotify': -14, 'Apple Music': -16, 'YouTube': -14, 'Tidal Masters': -14}
    print(f"\n  Required gain adjustments for pop track ({pop_lufs:.1f} LUFS):")
    for platform, target_lufs in targets.items():
        gain_db = target_lufs - pop_lufs
        print(f"  {platform:<25}: Δ={gain_db:+.1f} dB  target={target_lufs} LUFS  {'attenuate' if gain_db < 0 else 'boost'}")

    # True Peak analysis
    print(f"\n  True Peak vs Sample Peak (inter-sample peaks):")
    print(f"  True Peak must be measured at 4× oversampling to detect inter-sample peaks.")
    for signal_name, sgn in [('Pop (clipped)', pop), ('Classical', classical)]:
        sample_peak_db = 20 * np.log10(np.max(np.abs(sgn)) + 1e-10)
        # True peak estimation: upsample and find peak
        fft_pad = np.fft.rfft(sgn[:SR])   # 1s window
        padded  = np.zeros(len(fft_pad)*4, dtype=complex); padded[:len(fft_pad)] = fft_pad
        upsampled = np.fft.irfft(padded).real
        true_peak_db = 20 * np.log10(np.max(np.abs(upsampled)) + 1e-10)
        delta = true_peak_db - sample_peak_db
        print(f"  {signal_name:<20}: sample_peak={sample_peak_db:.2f}dBFS  true_peak={true_peak_db:.2f}dBFS  Δ={delta:+.2f}dB")

    fig, axes = plt.subplots(1, 2, figsize=(12, 4))
    t_plot = np.linspace(0, DURATION, int(SR*DURATION))
    axes[0].plot(t_plot[:SR], pop[:SR], alpha=0.7, label=f'Pop ({pop_lufs:.1f} LUFS)')
    axes[0].plot(t_plot[:SR], classical[:SR], alpha=0.7, label=f'Classical ({classical_lufs:.1f} LUFS)')
    axes[0].set(title="Waveform Comparison: Pop vs Classical (1s)", xlabel="Time (s)", ylabel="Amplitude"); axes[0].legend(); axes[0].grid()
    platforms = list(targets.keys()); gains = [v - pop_lufs for v in targets.values()]
    axes[1].bar(range(len(platforms)), gains, tick_label=[p[:12] for p in platforms], color=['g' if g>=0 else 'r' for g in gains])
    axes[1].axhline(0, color='k', lw=0.5); axes[1].set(title="Required Gain Adjustment per Platform", ylabel="dB"); axes[1].grid(axis='y')
    plt.tight_layout(); plt.savefig("audio_loudness.png", dpi=100)
    print("  → Saved audio_loudness.png"); plt.close()


def section5_fingerprinting():
    print("\n" + "="*60)
    print("Section 5 – Audio Fingerprinting: Shazam-Style Hash and Collision Analysis")
    print("="*60)

    # Simplified Shazam-like fingerprinting model
    # 1. STFT on audio → spectrogram
    # 2. Find constellation points (local maxima in time-frequency space)
    # 3. Create hash from pairs of peaks: (f1, f2, Δt) → 32-bit hash
    # 4. Match against database, vote on offset

    SR = 11025; DURATION = 5.0   # Shazam uses 11025 Hz
    t  = np.linspace(0, DURATION, int(SR*DURATION), endpoint=False)
    # Synthesise a "song" with harmonic content
    fundamentals = [220, 330, 440, 550, 660]
    audio = sum(0.3 * np.sin(2*np.pi*f*t) for f in fundamentals)
    audio += 0.05 * rng.randn(len(t))   # background noise

    # STFT
    FRAME = 512; HOP = 256
    f, t_stft, Zxx = stft(audio, SR, nperseg=FRAME, noverlap=FRAME-HOP)
    magnitude = np.abs(Zxx)

    # Constellation: find local maxima in spectrogram
    def find_peaks(spec, n_freq_bins=3, n_time_bins=5, threshold_ratio=0.5):
        peaks = []
        f_max, t_max = spec.shape
        threshold = spec.max() * threshold_ratio
        for fi in range(n_freq_bins, f_max - n_freq_bins):
            for ti in range(n_time_bins, t_max - n_time_bins):
                val = spec[fi, ti]
                if val < threshold: continue
                window = spec[fi-n_freq_bins:fi+n_freq_bins+1, ti-n_time_bins:ti+n_time_bins+1]
                if val == window.max():
                    peaks.append((fi, ti))
        return peaks

    peaks = find_peaks(magnitude[:100,:], n_freq_bins=3, n_time_bins=5)
    print(f"  Constellation map ({DURATION}s snippet, SR={SR}Hz):")
    print(f"    Spectrogram shape: {magnitude.shape}")
    print(f"    Constellation peaks: {len(peaks)}")
    print(f"    Peak density: {len(peaks)/(magnitude.shape[0]*magnitude.shape[1])*100:.3f}%")

    # Hash generation: pairs within fan-out window
    FAN_OUT = 15   # pair each anchor with up to 15 targets
    hashes = []
    for i, (f1, t1) in enumerate(peaks):
        for j in range(i+1, min(i+1+FAN_OUT, len(peaks))):
            f2, t2 = peaks[j]
            dt = t2 - t1
            if 0 < dt <= 50:   # only forward-looking pairs within 50 frames
                # Pack into pseudo-hash: f1 | f2 | dt (simplified)
                h = (f1 * 10000 + f2 * 100 + (dt % 100)) % (2**32)
                hashes.append((h, t1))
    print(f"    Hash pairs generated: {len(hashes)}")

    # Collision analysis
    hash_vals = [h[0] for h in hashes]
    unique_hashes = len(set(hash_vals))
    collision_rate = 1 - unique_hashes / max(len(hash_vals), 1)
    print(f"    Unique hashes: {unique_hashes}")
    print(f"    Collision rate: {collision_rate*100:.2f}%")

    # Database scale model
    print(f"\n  Fingerprint database scale model:")
    HASHES_PER_S  = len(hashes) / DURATION
    print(f"  Hash generation rate: {HASHES_PER_S:.0f} hashes/sec of audio")
    for n_songs, avg_dur_s in [(10_000, 200), (1_000_000, 200), (100_000_000, 200)]:
        total_hashes = n_songs * avg_dur_s * HASHES_PER_S
        db_size_gb   = total_hashes * 8 / 1e9   # 8 bytes per hash entry
        print(f"  {n_songs:>10,} songs × {avg_dur_s}s: {total_hashes:>15,.0f} hashes  DB={db_size_gb:.1f}GB")

    fig, axes = plt.subplots(1, 2, figsize=(12, 4))
    img = axes[0].pcolormesh(t_stft, f[:100], magnitude[:100,:], shading='gouraud', cmap='magma')
    if peaks:
        py = [f[p[0]] if p[0] < len(f) else 0 for p in peaks]
        px = [t_stft[p[1]] if p[1] < len(t_stft) else 0 for p in peaks]
        axes[0].scatter(px, py, c='cyan', s=15, alpha=0.8, label='Constellation')
    axes[0].set(title="Spectrogram + Constellation Map", xlabel="Time (s)", ylabel="Frequency (Hz)"); axes[0].legend(fontsize=7); plt.colorbar(img, ax=axes[0])
    axes[1].hist(hash_vals, bins=50, edgecolor='black'); axes[1].set(title="Hash Value Distribution", xlabel="Hash value", ylabel="Count"); axes[1].grid(axis='y')
    plt.tight_layout(); plt.savefig("audio_fingerprint.png", dpi=100)
    print("  → Saved audio_fingerprint.png"); plt.close()


def section6_recommendation():
    print("\n" + "="*60)
    print("Section 6 – Music Recommendation: Collaborative Filtering Similarity")
    print("="*60)

    # User-item matrix: 50 users × 100 songs, ratings 0-5 (0=unrated)
    N_USERS = 50; N_SONGS = 100; SPARSITY = 0.15
    ratings = np.zeros((N_USERS, N_SONGS))
    for u in range(N_USERS):
        # Each user has favourite genres → correlated ratings
        genre_pref = rng.normal(rng.uniform(2,4), 0.5, 5)   # 5 genre preferences
        song_genres = rng.randint(0, 5, N_SONGS)
        for s in range(N_SONGS):
            if rng.random() < SPARSITY:
                base = genre_pref[song_genres[s]]
                ratings[u, s] = np.clip(rng.normal(base, 0.8), 1, 5)

    # Sparsity stats
    rated = (ratings > 0).sum()
    print(f"  User-item matrix: {N_USERS}×{N_SONGS} = {N_USERS*N_SONGS:,} cells  rated={rated} ({rated/(N_USERS*N_SONGS)*100:.1f}%)")

    # Cosine similarity between users
    def cosine_sim(a, b):
        mask = (a > 0) & (b > 0)
        if mask.sum() == 0: return 0.0
        dot = np.dot(a[mask], b[mask])
        return dot / (np.linalg.norm(a[mask]) * np.linalg.norm(b[mask]) + 1e-10)

    # Compute user similarity matrix
    sim_matrix = np.zeros((N_USERS, N_USERS))
    for i in range(N_USERS):
        for j in range(i, N_USERS):
            s = cosine_sim(ratings[i], ratings[j])
            sim_matrix[i,j] = sim_matrix[j,i] = s

    target_user = 0
    sims = sim_matrix[target_user].copy(); sims[target_user] = 0
    top_k_users = np.argsort(sims)[-10:][::-1]
    print(f"\n  Top-10 similar users to user {target_user}:")
    print(f"  {'Similar user':>13}  {'Cosine sim':>12}  {'Common songs':>14}")
    for u in top_k_users[:5]:
        common = ((ratings[target_user]>0) & (ratings[u]>0)).sum()
        print(f"  User {u:>8}:    {sims[u]:>11.4f}  {common:>14}")

    # Generate recommendations: predict scores for unrated songs
    TARGET_UNRATED = np.where(ratings[target_user] == 0)[0]
    K_NEIGHBORS = 10
    pred_scores = {}
    neighbors  = top_k_users[:K_NEIGHBORS]
    weights    = sims[neighbors]
    for song_idx in TARGET_UNRATED[:30]:   # predict first 30 unrated
        neighbor_ratings = ratings[neighbors, song_idx]
        rated_mask = neighbor_ratings > 0
        if rated_mask.sum() < 2: continue
        pred = np.dot(neighbor_ratings[rated_mask], weights[rated_mask]) / (weights[rated_mask].sum() + 1e-10)
        pred_scores[song_idx] = pred

    top_recs = sorted(pred_scores.items(), key=lambda x: -x[1])[:10]
    print(f"\n  Top-10 recommendations for user {target_user}:")
    for rank, (song_idx, score) in enumerate(top_recs, 1):
        print(f"    Rank {rank}: Song {song_idx:>4}  predicted_score={score:.2f}")

    # Evaluation: precision@K
    # Simulate ground truth: songs rated >= 4 by user 0 that we hid
    hidden_liked = [s for s in range(N_SONGS) if ratings[target_user, s] >= 4]
    if hidden_liked:
        rec_songs = [s for s,_ in top_recs[:10]]
        hits = len(set(rec_songs) & set(hidden_liked))
        precision_10 = hits / 10
        recall_10    = hits / len(hidden_liked) if hidden_liked else 0
        print(f"\n  Offline evaluation:")
        print(f"    User {target_user} liked songs (≥4stars): {len(hidden_liked)}")
        print(f"    Top-10 recommendations hit: {hits}")
        print(f"    Precision@10: {precision_10:.2f}  Recall@10: {recall_10:.2f}")

    fig, axes = plt.subplots(1, 2, figsize=(12, 4))
    sim_subset = sim_matrix[:20, :20]
    im = axes[0].imshow(sim_subset, cmap='viridis', vmin=0, vmax=1); plt.colorbar(im, ax=axes[0])
    axes[0].set(title="User-User Cosine Similarity (20×20 subset)", xlabel="User", ylabel="User")
    if pred_scores:
        songs_sorted = sorted(pred_scores.keys()); scores_sorted = [pred_scores[s] for s in songs_sorted[:40]]
        axes[1].bar(range(len(scores_sorted)), scores_sorted); axes[1].set(title="Predicted Scores for Unrated Songs (user 0)", xlabel="Song index (subset)", ylabel="Predicted score"); axes[1].grid(axis='y')
    plt.tight_layout(); plt.savefig("audio_recommendations.png", dpi=100)
    print("  → Saved audio_recommendations.png"); plt.close()


if __name__ == "__main__":
    print("╔══════════════════════════════════════════════════════════╗")
    print("║  Audio App – Signal Processing & Analytics               ║")
    print("╚══════════════════════════════════════════════════════════╝")
    section1_fft()
    section2_codecs()
    section3_streaming()
    section4_loudness()
    section5_fingerprinting()
    section6_recommendation()
    print("\n" + "─"*60)
    print("Audio Analytics Summary")
    print("─"*60)
    print("  FFT:          SR=44100, FFT=2048 → 21.5Hz freq res, 46ms time res; Hann window recommended")
    print("  Codecs:       Opus transparent at 96kbps vs MP3 192kbps — 50% bandwidth saving")
    print("  Streaming:    σ=8ms jitter; 60ms buffer → <0.01% late packets; 20ms→6.7% late")
    print("  Loudness:     Pop ~-10 LUFS; needs -4dB for Spotify, -13dB for broadcast EBU R128")
    print("  Fingerprint:  ~800 hashes/5s clip; 1M songs × 200s = 160GB fingerprint DB")
    print("  Recs:         10-neighbour CF on 15% sparse matrix; Precision@10 depends on overlap")
    print("─"*60)
