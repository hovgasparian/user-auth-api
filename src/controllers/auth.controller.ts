import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { sendErrorResponse, sendSuccessResponse } from "../../utils/helper";
import AuthService from "../services/auth.service";
import { LoginDto, RegisterDto } from "../../utils/types";
import { UserRole } from "../../models/user-role.enum";

class AuthController {
  private authService: AuthService;

  constructor(authService: AuthService = new AuthService()) {
    this.authService = authService;
  }

  async registration(
    req: Request<{}, {}, RegisterDto>,
    res: Response
  ): Promise<Response> {
    try {
      const { email, password, fullName, birthDate } = req.body;

      const result = await this.authService.registration({
        email,
        password,
        fullName,
        birthDate: new Date(birthDate),
      });

      return sendSuccessResponse(
        res,
        {
          user: result.user,
          accessToken: result.accessToken,
        },
        StatusCodes.CREATED
      );
    } catch (error: unknown) {
      if (error instanceof Error) {
        return sendErrorResponse(res, error.message);
      }

      return sendErrorResponse(res, "Registration failed");
    }
  }

  async login(
    req: Request<{}, {}, LoginDto>,
    res: Response
  ): Promise<Response> {
    try {
      const { email, password } = req.body;

      const result = await this.authService.login({ email, password });

      return sendSuccessResponse(res, result, StatusCodes.OK);
    } catch (error: unknown) {
      if (error instanceof Error) {
        return sendErrorResponse(res, error.message, StatusCodes.UNAUTHORIZED);
      }
      return sendErrorResponse(res, "Login failed", StatusCodes.UNAUTHORIZED);
    }
  }

  async getUserById(req: Request, res: Response) {
    try {
      const idParam = req.params.id;
      const id = Array.isArray(idParam) ? idParam[0] : idParam;

      const user = await this.authService.getUserById(id);

      if (!user) {
        return sendErrorResponse(res, "User not found", StatusCodes.NOT_FOUND);
      }

      if (req.user!.id !== id && req.user!.role !== "admin") {
        return sendErrorResponse(res, "Forbidden", StatusCodes.FORBIDDEN);
      }

      return sendSuccessResponse(res, { user }, StatusCodes.OK);
    } catch (error: unknown) {
      if (error instanceof Error) {
        return sendErrorResponse(res, error.message);
      }
      return sendErrorResponse(res, "Failed to get user");
    }
  }

  async getAllUsers(req: Request, res: Response) {
    try {
      if (req.user!.role !== "admin") {
        return sendErrorResponse(res, "Forbidden", StatusCodes.FORBIDDEN);
      }

      const users = await this.authService.getAllUsers();

      return sendSuccessResponse(res, { users }, StatusCodes.OK);
    } catch (error: unknown) {
      if (error instanceof Error) {
        return sendErrorResponse(res, error.message);
      }
      return sendErrorResponse(res, "Failed to get users");
    }
  }

  async toggleBlockUser(req: Request, res: Response): Promise<Response> {
    try {
      const idParam = req.params.id;
      const id = Array.isArray(idParam) ? idParam[0] : idParam;

      const { isBlocked } = req.body;

      if (typeof isBlocked !== "boolean") {
        return sendErrorResponse(
          res,
          "isBlocked must be a boolean",
          StatusCodes.BAD_REQUEST
        );
      }

      const targetUser = await this.authService.getUserById(id);

      if (!targetUser) {
        return sendErrorResponse(res, "User not found", StatusCodes.NOT_FOUND);
      }

      if (req.user!.id !== id && req.user!.role !== UserRole.ADMIN) {
        return sendErrorResponse(res, "Forbidden", StatusCodes.FORBIDDEN);
      }

      if (req.user!.id === id && !isBlocked && targetUser.isBlocked) {
        return sendErrorResponse(
          res,
          "You cannot unblock yourself. Please contact administrator.",
          StatusCodes.FORBIDDEN
        );
      }

      const updatedUser = await this.authService.toggleBlockUser(id, isBlocked);

      const { password, ...userWithoutPassword } = updatedUser.toJSON();

      return sendSuccessResponse(
        res,
        {
          user: userWithoutPassword,
          message: isBlocked
            ? "User blocked successfully"
            : "User unblocked successfully",
        },
        StatusCodes.OK
      );
    } catch (error: unknown) {
      if (error instanceof Error) {
        return sendErrorResponse(res, error.message);
      }
      return sendErrorResponse(res, "Failed to update user block status");
    }
  }
}

export default AuthController;
