import { Response } from "express";
import { StatusCodes } from "http-status-codes";

interface SuccessResponse<T> {
  success: true;
  data: T;
}

interface ErrorResponse {
  success: false;
  error: string;
}

export const sendSuccessResponse = <T>(
  res: Response,
  data: T,
  statusCode: StatusCodes = StatusCodes.OK
): Response<SuccessResponse<T>> => {
  return res.status(statusCode).json({
    success: true,
    data,
  });
};

export const sendErrorResponse = (
  res: Response,
  errorMessage: string,
  statusCode: StatusCodes = StatusCodes.BAD_REQUEST
): Response<ErrorResponse> => {
  return res.status(statusCode).json({
    success: false,
    error: errorMessage,
  });
};
