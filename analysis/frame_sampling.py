"""Deterministic frame sampling for ocular analysis.

Ensures repeatable frame selection, downsampling when appropriate, and timestamp preservation.
"""

from dataclasses import dataclass
from typing import Iterator, List, Optional, Tuple
from analysis.config import AnalysisConfig, DEFAULT_CONFIG
from analysis.contracts import SampledFrame
from analysis.video_io import VideoReader


@dataclass
class SamplingStats:
    """Lightweight counters populated while streaming sampled frames."""

    total_read: int = 0
    corrupt_count: int = 0
    sampled_count: int = 0
    first_timestamp_ms: Optional[float] = None
    last_timestamp_ms: Optional[float] = None


def determine_sampling_stride(recorded_fps: float, target_fps: float) -> int:
    """Computes deterministic integer stride based on recorded and target frame rates.

    Ensures that high-frame-rate videos (e.g. 60 FPS) are downsampled to target (e.g. 30 FPS),
    while videos at or below target FPS preserve all frames (stride = 1).
    """
    if recorded_fps <= 0 or target_fps <= 0:
        return 1

    ratio = recorded_fps / target_fps
    if ratio >= 1.75:
        return max(1, int(round(ratio)))
    return 1


def iter_sampled_frames(
    reader: VideoReader,
    config: AnalysisConfig = DEFAULT_CONFIG,
    stats: Optional[SamplingStats] = None,
) -> Iterator[SampledFrame]:
    """Deterministically streams sampled frames from VideoReader one at a time.

    Populates `stats` (if provided) without buffering decoded frames in memory.
    """
    meta = reader.probe_metadata()
    has_reliable_fps = 1.0 <= meta.fps <= 240.0
    stride = determine_sampling_stride(meta.fps, config.target_fps) if has_reliable_fps else 1
    min_interval_ms = (1000.0 / config.target_fps) if config.target_fps > 0 else 33.33

    s = stats if stats is not None else SamplingStats()
    last_sampled_ts: float | None = None

    for frame_info in reader.read_frames():
        s.total_read += 1

        if not frame_info.is_valid:
            s.corrupt_count += 1

        if has_reliable_fps:
            should_take = frame_info.frame_index % stride == 0
        else:
            # For VFR WebM containers lacking reliable FPS headers, sample via hardware timestamps
            should_take = (
                last_sampled_ts is None
                or (frame_info.timestamp_ms - last_sampled_ts) >= (min_interval_ms * 0.85)
            )

        if should_take:
            if s.first_timestamp_ms is None:
                s.first_timestamp_ms = frame_info.timestamp_ms
            s.last_timestamp_ms = frame_info.timestamp_ms
            s.sampled_count += 1
            last_sampled_ts = frame_info.timestamp_ms
            yield frame_info
            if s.sampled_count >= config.max_frames:
                break


def sample_frames(
    reader: VideoReader,
    config: AnalysisConfig = DEFAULT_CONFIG,
) -> Tuple[List[SampledFrame], int, int]:
    """Deterministically samples frames from VideoReader into a list.

    Prefer `iter_sampled_frames` in production pipelines to avoid buffering all frames in RAM.

    Returns:
        (sampled_frames, total_frames_read, dropped_or_corrupt_count)
    """
    stats = SamplingStats()
    sampled = list(iter_sampled_frames(reader, config, stats=stats))
    return sampled, stats.total_read, stats.corrupt_count

