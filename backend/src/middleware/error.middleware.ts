import { Request, Response, NextFunction } from "express";

export class ApiError extends Error {
  constructor(public status: number, message: string, public details?: unknown) {
    super(message);
    this.name = "ApiError";
  }
}

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(`[API Error] ${req.method} ${req.path}:`, err);

  if (err instanceof ApiError) {
    return res.status(err.status).json({
      detail: err.message,
      status: err.status,
      details: err.details,
    });
  }

  return res.status(500).json({
    detail: "Internal server error occurred.",
    message: err.message,
  });
};
