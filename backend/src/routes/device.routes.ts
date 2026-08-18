import { Router, Request, Response } from "express";

export const deviceRouter = Router();

// GET /api/v1/devices/status - Current connected device status
deviceRouter.get("/status", (_req: Request, res: Response) => {
  return res.json({
    id: "FOC-2026-X12",
    name: "FOCEYE Pi-Tracker v2 (Raspberry Pi 5)",
    status: "connected",
    battery: 88,
    connection: "Bluetooth 5.3 Low Energy / WebSocket",
    firmwareVersion: "v3.2.1",
  });
});

// POST /api/v1/devices/pair - Pair hardware device
deviceRouter.post("/pair", (req: Request, res: Response) => {
  const serial = req.body.serial_number || "FOC-2026-X12";
  return res.json({
    id: serial,
    name: "FOCEYE Pi-Tracker v2 (Raspberry Pi 5)",
    status: "connected",
    battery: 88,
    connection: "Bluetooth 5.3 Low Energy / WebSocket",
    firmwareVersion: "v3.2.1",
  });
});

// POST /api/v1/devices/disconnect - Unpair hardware device
deviceRouter.post("/disconnect", (_req: Request, res: Response) => {
  return res.json({
    success: true,
    message: "Device disconnected successfully.",
  });
});
