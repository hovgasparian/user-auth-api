import bcrypt from "bcrypt";
import { ModelStatic } from "sequelize";
import { User } from "../../models/User.js";
import { generateAccessToken } from "../../utils/jwt.js";
import { UserRole } from "../../models/user-role.enum.js";
import { AuthResult, LoginDto, RegisterDto } from "../../utils/types.js";

class AuthService {
  private usersModel: ModelStatic<User>;

  constructor(usersModel: ModelStatic<User> = User) {
    this.usersModel = usersModel;
  }

  async registration(dto: RegisterDto): Promise<AuthResult> {
    const { email, password, fullName, birthDate } = dto;

    const existingUser = await this.usersModel.findOne({ where: { email } });
    if (existingUser) {
      if (existingUser.isBlocked) {
        throw new Error(
          "This email belongs to a blocked account. Please contact administrator."
        );
      }
      throw new Error("User already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await this.usersModel.create({
      email,
      password: hashedPassword,
      fullName,
      birthDate,
      role: UserRole.USER,
      isActive: true,
      isBlocked: false,
    });

    const accessToken = generateAccessToken(user);

    return { user, accessToken };
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const { email, password } = dto;

    const user = await this.usersModel.findOne({ where: { email } });
    if (!user) {
      throw new Error("Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error("Invalid email or password");
    }

    if (user.isBlocked) {
      throw new Error(
        "Your account has been blocked. Please contact administrator."
      );
    }

    const accessToken = generateAccessToken(user);

    return { user, accessToken };
  }

  async getUserById(id: string): Promise<User | null> {
    return this.usersModel.findByPk(id, {
      attributes: { exclude: ["password"] },
    });
  }

  async getAllUsers(): Promise<User[]> {
    return this.usersModel.findAll({
      attributes: { exclude: ["password"] },
      order: [["createdAt", "DESC"]],
    });
  }

  async toggleBlockUser(id: string, isBlocked: boolean): Promise<User> {
    const user = await this.usersModel.findByPk(id);

    if (!user) throw new Error("User not found");

    user.isBlocked = isBlocked;
    await user.save();

    return user;
  }

  async getUserByIdSafe(id: string): Promise<User | null> {
    return this.usersModel.findByPk(id, {
      attributes: {
        exclude: ["password"],
      },
    });
  }
}

export default AuthService;
