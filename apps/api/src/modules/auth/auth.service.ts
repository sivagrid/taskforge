import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { redis } from '../../config/redis';
import { User } from '../../models/user.model';
import { UnauthorizedError, ConflictError } from '../../shared/errors';
import { RegisterDto, LoginDto } from './auth.dto';

const JWT_SECRET        = process.env.JWT_SECRET!;
const REFRESH_SECRET    = process.env.REFRESH_SECRET!;
const ACCESS_EXPIRES    = '15m';
const REFRESH_EXPIRES_S = 7 * 24 * 60 * 60; // 7 days in seconds

export class AuthService {
  generateTokens(userId: string, role: string) {
    const accessToken  = jwt.sign({ sub: userId, role }, JWT_SECRET,     { expiresIn: ACCESS_EXPIRES });
    const refreshToken = jwt.sign({ sub: userId },      REFRESH_SECRET,  { expiresIn: '7d' });
    return { accessToken, refreshToken };
  }

  async register(dto: RegisterDto) {
    const exists = await User.findOne({ email: dto.email });
    if (exists) throw new ConflictError('Email already registered');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await User.create({
      email: dto.email,
      passwordHash,
      name: dto.name,
      role: dto.role ?? 'member',
    });

    const tokens = this.generateTokens(user._id.toString(), user.role);
    await redis.setex(`refresh:${user._id}`, REFRESH_EXPIRES_S, tokens.refreshToken);

    return {
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const user = await User.findOne({ email: dto.email }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedError('Invalid credentials'); // same message — no enumeration
    }

    const tokens = this.generateTokens(user._id.toString(), user.role);
    // Store refresh token in Redis for revocation tracking
    await redis.setex(`refresh:${user._id}`, REFRESH_EXPIRES_S, tokens.refreshToken);

    return {
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      ...tokens,
    };
  }

  async refresh(refreshToken: string) {
    try {
      const payload = jwt.verify(refreshToken, REFRESH_SECRET) as any;
      // Verify token is the one we issued (rotation invalidates old tokens)
      const stored = await redis.get(`refresh:${payload.sub}`);
      if (stored !== refreshToken) throw new Error('Token reuse detected');

      const user = await User.findById(payload.sub);
      if (!user) throw new Error('User not found');

      const tokens = this.generateTokens(user._id.toString(), user.role);
      await redis.setex(`refresh:${user._id}`, REFRESH_EXPIRES_S, tokens.refreshToken);
      return tokens;
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }
  }

  async logout(userId: string) {
    await redis.del(`refresh:${userId}`); // instant revocation
  }
}
