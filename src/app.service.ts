import { Injectable } from '@nestjs/common';

import { serviceNow } from './common/time';

@Injectable()
export class AppService {
  getHello(): string {
    return `Hello POPO! (popo-${
      process.env.POPO_VERSION
    }) (server now: ${new Date().toISOString()}, KST now: ${serviceNow().format(
      'YYYY-MM-DD HH:mm:ss',
    )})`;
  }
}
