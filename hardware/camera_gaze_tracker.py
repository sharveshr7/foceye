#!/usr/bin/env python3
"""
FOCEYE Hardware Link - Raspberry Pi Camera Eye & Pupil Tracker
Captures frames from USB / Pi Camera Module (CSI), computes normalized eye pupil centers,
and streams 32-byte binary telemetry frames to FOCEYE.
"""

import asyncio
import struct
import time
import math
import sys
import argparse

try:
    import cv2
    import numpy as np
    import websockets
except ImportError:
    print("❌ Missing required dependencies. Install on Raspberry Pi via:")
    print("   pip install opencv-python numpy websockets")
    sys.exit(1)

MAGIC_HEADER = 101.0

def pack_telemetry_frame(x: float, y: float, pupil_left: float, pupil_right: float,
                         confidence: float, battery: float, fps: float) -> bytes:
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

class PupilTracker:
    def __init__(self, camera_index: int = 0, width: int = 640, height: int = 480):
        self.cap = cv2.VideoCapture(camera_index)
        self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, width)
        self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, height)
        self.cap.set(cv2.CAP_PROP_FPS, 60)
        self.width = width
        self.height = height

    def get_gaze_frame(self):
        ret, frame = self.cap.read()
        if not ret:
            # Fallback if camera frame drops
            return 0.5, 0.5, 3.8, 3.8, 0.5

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        blurred = cv2.GaussianBlur(gray, (7, 7), 0)

        # Thresholding for dark pupil center isolation
        _, thresh = cv2.threshold(blurred, 35, 255, cv2.THRESH_BINARY_INV)

        # Find pupil contours
        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        gaze_x = 0.5
        gaze_y = 0.5
        pupil_diam_mm = 3.8
        confidence = 0.95

        if contours:
            # Select largest round contour (pupil)
            largest_contour = max(contours, key=cv2.contourArea)
            area = cv2.contourArea(largest_contour)

            if 80 < area < 15000:
                ((cx, cy), radius) = cv2.minEnclosingCircle(largest_contour)
                gaze_x = np.clip(cx / self.width, 0.0, 1.0)
                gaze_y = np.clip(cy / self.height, 0.0, 1.0)
                pupil_diam_mm = np.clip((radius * 2 * 0.15), 2.0, 8.0) # Approx mm conversion
                confidence = 0.98

        return float(gaze_x), float(gaze_y), float(pupil_diam_mm), float(pupil_diam_mm), float(confidence)

    def release(self):
        if self.cap.isOpened():
            self.cap.release()

async def run_camera_stream(server_url: str, secret: str, session_id: str, device_id: str, camera_index: int = 0):
    full_url = f"{server_url}?type=raspberry_pi&secret={secret}&sessionId={session_id}&deviceId={device_id}"
    tracker = PupilTracker(camera_index=camera_index)

    print(f"📷 [Camera Initialized] Streaming eye-tracking telemetry to {server_url}...")

    try:
        while True:
            try:
                async with websockets.connect(full_url, ping_interval=20, ping_timeout=10) as ws:
                    print("✅ [Connected & Authenticated] Live camera telemetry streaming...")
                    ack = await ws.recv()
                    print(f"📥 Server Ack: {ack}")

                    last_time = time.time()
                    frame_count = 0

                    while True:
                        t0 = time.time()
                        gx, gy, pl, pr, conf = tracker.get_gaze_frame()

                        dt = time.time() - last_time
                        fps = 1.0 / dt if dt > 0 else 60.0
                        last_time = time.time()

                        payload = pack_telemetry_frame(
                            x=gx,
                            y=gy,
                            pupil_left=pl,
                            pupil_right=pr,
                            confidence=conf,
                            battery=95.0,
                            fps=min(120.0, fps)
                        )

                        await ws.send(payload)
                        frame_count += 1

                        # Cap at ~60-90 FPS
                        elapsed = time.time() - t0
                        if elapsed < 0.016:
                            await asyncio.sleep(0.016 - elapsed)

            except Exception as err:
                print(f"⚠️ Reconnecting: {err}")
                await asyncio.sleep(3)
    finally:
        tracker.release()

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="ws://localhost:5001/api/v1/ws/device")
    parser.add_argument("--secret", default="foceye_hardware_pi5_secure_key")
    parser.add_argument("--session", default="default_session")
    parser.add_argument("--device", default="FOC-PI5-CAM01")
    parser.add_argument("--camera", type=int, default=0)
    args = parser.parse_args()

    asyncio.run(run_camera_stream(args.url, args.secret, args.session, args.device, args.camera))
