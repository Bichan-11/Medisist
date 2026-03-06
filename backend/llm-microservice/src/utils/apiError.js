export class apiError extends Error {
  constructor(errMessage, statusCode) {
    super(errMessage);
    this.statusCode = statusCode;
    const codeStr = String(statusCode || "");
    this.status = codeStr.startsWith("4") ? "Fail" : "Error";
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
