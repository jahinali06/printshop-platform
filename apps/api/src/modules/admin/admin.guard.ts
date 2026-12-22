import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

/** Lets only shop staff (ADMIN or STAFF accounts) through. Use after JwtAuthGuard. */
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const role = context.switchToHttp().getRequest().user?.role;
    if (role === 'ADMIN' || role === 'STAFF') return true;
    throw new ForbiddenException('This page is for PrintBasket staff only');
  }
}
