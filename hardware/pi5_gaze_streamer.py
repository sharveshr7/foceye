#!/usr/bin/env python3
"""
FOCEYE Hardware Link - Raspberry Pi 5 High-Frequency Gaze Streamer
Streams real-time 32-byte binary telemetry frames (60-120 FPS) to FOCEYE WebSocket Server.

Protocol Specification (8 x float32 = 32 bytes, Little-Endian '<8f'):
  [0] = 101.0 (Magic Protocol Header)
  [1] = x (0.0 to 1.0 normalized gaze X)
  [2] = y (0.0 to 1.0 normalized gaze Y)
  [3] = pupilLeft (mm)
  [4] = pupilRight (mm)
  [5] = confidence (0.0 to 1.0)
  [6] = battery (0 to 100 %)
  [7] = fps (camera acquisition rate)
"""

import asyncio
import struct
import time
import math
import sys
import argparse

try:
    import websockets
except ImportError:
    print("❌ 'websockets' library is missing. Install with: pip install websockets")
    sys.exit(1)

# Default Server Configuration
DEFAULT_WS_URL = "ws://localhost:5001/api/v1/ws/device"
DEFAULT_DEVICE_SECRET = "foceye_hardware_pi5_secure_key"
DEFAULT_SESSION_ID = "default_session"
DEFAULT_DEVICE_ID = "FOC-PI5-001"
MAGIC_HEADER = 101.0

def pack_telemetry_frame(x: float, y: float, pupil_left: float, pupil_right: float,
                         confidence: float, battery: float, fps: float) -> bytes:
    """
    Packs 7 telemetry metrics + magic header into a 32-byte binary buffer (float32, little-endian).
    """
    return struct.pack(
        "<8f",
        MAGIC_HEADER,
        float(x),
        float(y),
        float(pupil_left),
        float(pupil_right),
        float(confidence),
        float(battery),
        float(fps)
    )

async def stream_gaze_data(server_url: str, secret: str, session_id: str, device_id: str, target_fps: int = 60):
    """
    Connects to FOCEYE WebSocket gateway and continuously streams high-frequency binary frames.
    """
    full_url = f"{server_url}?type=raspberry_pi&secret={secret}&sessionId={session_id}&deviceId={device_id}"
    delay_between_frames = 1.0 / target_fps

    print(f"🔗 [FOCEYE Link] Connecting to gateway: {server_url}")
    print(f"   Device ID: {device_id} | Session: {session_id} | Target Rate: {target_fps} FPS")

    while True:
        try:
            async with websockets.connect(full_url, ping_interval=20, ping_timeout=10) as ws:
                print("✅ [FOCEYE Link] Handshake Authenticated! Starting telemetry stream...")

                # Receive server acknowledgment frame
                ack = await ws.recv()
                print(f"📥 [Server Ack]: {ack}")

                start_time = time.time()
                frame_count = 0
                battery_level = 98.5

                while True:
                    loop_start = time.time()
                    elapsed = time.time() - start_time

                    # -------------------------------------------------------------
                    # REPLACE THIS BLOCK WITH YOUR REAL EYE-TRACKER CAMERA CAPTURE
                    # Example: x, y, pupil_l, pupil_r, conf = camera_tracker.get_gaze()
                    # -------------------------------------------------------------
                    # Smooth Lissajous / Circular Synthetic Trajectory (Bench Testing)
                    x = 0.5 + 0.35 * math.sin(elapsed * 1.5)
                    y = 0.5 + 0.25 * math.cos(elapsed * 2.0)
                    pupil_left = 3.8 + 0.4 * math.sin(elapsed * 0.5)
                    pupil_right = 3.8 + 0.4 * math.sin(elapsed * 0.5)
                    confidence = 0.98

                    # Slow simulated battery discharge
                    battery_level = max(10.0, 98.5 - (elapsed * 0.01))
                    actual_fps = target_fps

                    # Pack into 32-byte Binary Buffer
                    binary_payload = pack_telemetry_frame(
                        x=x,
                        y=y,
                        pupil_left=pupil_left,
                        pupil_right=pupil_right,
                        confidence=confidence,
                        battery=battery_level,
                        fps=actual_fps
                    )

                    # High-speed send as binary WebSocket frame
                    await ws.send(binary_payload)
                    frame_count += 1

                    if frame_count % (target_fps * 5) == 0:
                        print(f"📡 [Streaming] Sent {frame_count} frames | X={x:.3f}, Y={y:.3f}, Pupils=({pupil_left:.2f}, {pupil_right:.2f}) mm | Battery={battery_level:.1f}%")

                    # Maintain precise 60-120 FPS timing
                    elapsed_frame = time.time() - loop_start
                    sleep_time = delay_between_frames - elapsed_frame
                    if sleep_time > 0:
                        await asyncio.sleep(sleep_time)

        except (websockets.exceptions.ConnectionClosedError, websockets.exceptions.ConnectionClosedOK) as e:
            print(f"⚠️ [Connection Closed] Server disconnected ({e}). Retrying in 3 seconds...")
            await asyncio.sleep(3)
        except Exception as e:
            print(f"❌ [Connection Error] {e}. Retrying in 3 seconds...")
            await asyncio.sleep(3)

def main():
    parser = argparse.ArgumentParser(description="FOCEYE Raspberry Pi 5 Telemetry Streamer")
    parser.add_argument("--url", default=DEFAULT_WS_URL, help="WebSocket Server URL (e.g. ws://192.168.1.50:5001/api/v1/ws/device)")
    parser.add_argument("--secret", default=DEFAULT_DEVICE_SECRET, help="Hardware Device Auth Secret")
    parser.add_argument("--session", default=DEFAULT_SESSION_ID, help="Session Room ID to stream into")
    parser.add_argument("--device", default=DEFAULT_DEVICE_ID, help="Hardware Serial/Device ID")
    parser.add_argument("--fps", type=int, default=60, help="Target frames per second (e.g. 60 or 120)")

    args = parser.parse_args()

    try:
        asyncio.run(stream_gaze_data(
            server_url=args.url,
            secret=args.secret,
            session_id=args.session,
            device_id=args.device,
            target_fps=args.fps
        ))
    except KeyboardInterrupt:
        print("\n🛑 Telemetry streaming stopped by user.")

if __name__ == "__main__":
    main()
