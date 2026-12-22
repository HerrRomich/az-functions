import { AuthenticationError } from '@herrromich/az-functions';
import { inject, injectable } from 'inversify';
import jwt from 'jsonwebtoken';
import { JwksClient } from 'jwks-rsa';
import { APP_CONFIG, AppConfig } from '../app-config';

@injectable()
export class JwtService {
  private readonly client: JwksClient;

  constructor(
    @inject(APP_CONFIG)
    private readonly appConfig: AppConfig,
  ) {
    this.client = new JwksClient({
      jwksUri: `https://login.microsoftonline.com/${this.appConfig.tenantId}/discovery/v2.0/keys`,
    });
  }

  getKey(header: jwt.JwtHeader, callback: jwt.SigningKeyCallback) {
    this.client.getSigningKey(header.kid, (err, key) => {
      if (err) return callback(err);
      const signingKey = key?.getPublicKey();
      callback(null, signingKey);
    });
  }

  async verifyToken(token: string): Promise<jwt.JwtPayload> {
    return new Promise((resolve, reject) => {
      jwt.verify(
        token,
        this.getKey.bind(this),
        {
          audience: `api://${this.appConfig.apiClientId}`,
          issuer: `https://sts.windows.net/${this.appConfig.tenantId}/`,
          algorithms: ['RS256'],
        },
        (err, decoded) => {
          if (err !== null) {
            reject(new AuthenticationError('Error verifying JWT token', { cause: err }));
          } else if (decoded === undefined || typeof decoded === 'string') {
            reject(new AuthenticationError('Invalid JWT token'));
          } else {
            resolve(decoded);
          }
        },
      );
    });
  }
}
