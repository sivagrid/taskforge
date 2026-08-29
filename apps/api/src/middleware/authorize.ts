import { Request, Response, NextFunction } from 'express';
import { ForbiddenError } from '../shared/errors';

type Role = 'admin' | 'manager' | 'member' | 'viewer';

// Role hierarchy — each level inherits all lower roles' permissions
const ROLE_RANK: Record<Role, number> = {
  viewer:  0,
  member:  1,
  manager: 2,
  admin:   3,
};

export function authorize(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const userRank   = ROLE_RANK[req.user!.role as Role] ?? -1;
    const minRequired = Math.min(...allowedRoles.map(r => ROLE_RANK[r]));
    if (userRank < minRequired) throw new ForbiddenError();
    next();
  };
}
