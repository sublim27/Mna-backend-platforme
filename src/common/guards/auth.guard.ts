import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from '../../auth/auth.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    console.log('HEADERS:', request.headers);
    console.log('COOKIES:', request.headers.cookie);

    const session = await this.authService.getSession(request);

    if (!session) {
      throw new UnauthorizedException('You must be logged in');
    }

    request.user = session.user;
    request.session = session.session;

    return true;
  }
}