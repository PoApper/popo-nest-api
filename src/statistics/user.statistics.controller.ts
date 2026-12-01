import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';

import { parseServiceDate, serviceNow } from '../common/time';
import { inDateRange, inServiceRange } from '../common/date-range';
import { UserService } from '../popo/user/user.service';
import { Public } from '../common/public-guard.decorator';

@ApiTags('Statistics - User')
@Controller('statistics/user')
export class UserStatisticsController {
  constructor(private readonly userService: UserService) {}

  @Public()
  @ApiOperation({
    summary: '기간 별 유저 가입 통계',
  })
  @ApiQuery({
    name: 'start',
    required: true,
    type: String,
    example: '20200101',
  })
  @ApiQuery({
    name: 'end',
    required: true,
    type: String,
    example: '20250101',
  })
  @Get()
  async getUserRegisterStatistics(@Query() query) {
    const query_start = parseServiceDate(query.start);
    const query_end = parseServiceDate(query.end);

    const data = {};
    const query_idx = query_start;

    while (query_idx.isBefore(query_end)) {
      const target_month = query_idx.format('YYYY-MM');
      const target_start = query_idx.toDate();
      const target_end = query_idx.add(1, 'M').toDate();

      console.log(target_month, target_start, target_end);

      data[target_month] = await this.userService.count({
        createdAt: inDateRange(target_start, target_end),
      });
    }

    return {
      label: 'user',
      data: data,
    };
  }

  @Public()
  @ApiOperation({
    summary:
      '전체 유저 수, 오늘 가입 유저 수, 이번주 가입 유저 수, 오늘 로그인 유저 수, 이번주 로그인 유저 수',
  })
  @Get('count')
  async countInfo() {
    const now = serviceNow();
    const totalUserCnt = await this.userService.count();

    const todayRegisterUserCnt = await this.userService.count({
      createdAt: inServiceRange('day', now),
    });
    const todayLoginUserCnt = await this.userService.count({
      lastLoginAt: inServiceRange('day', now),
    });

    const thisWeekRegisterUserCnt = await this.userService.count({
      createdAt: inServiceRange('isoWeek', now),
    });
    const thisWeekLoginUserCnt = await this.userService.count({
      lastLoginAt: inServiceRange('isoWeek', now),
    });

    return {
      totalUserCnt,
      todayRegisterUserCnt,
      todayLoginUserCnt,
      thisWeekRegisterUserCnt,
      thisWeekLoginUserCnt,
    };
  }
}
