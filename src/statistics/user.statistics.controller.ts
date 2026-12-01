import { Controller, Get, Query } from '@nestjs/common';
import { Between } from 'typeorm';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';

import { serviceNow, toServiceTime } from '../common/time';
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
    const query_start = toServiceTime(query.start);
    const query_end = toServiceTime(query.end);

    const data = {};
    const query_idx = query_start;

    while (query_idx.isBefore(query_end)) {
      const target_month = query_idx.format('YYYY-MM');
      const target_start = query_idx.toDate();
      const target_end = query_idx.add(1, 'M').toDate();

      console.log(target_month, target_start, target_end);

      data[target_month] = await this.userService.count({
        createdAt: Between(target_start, target_end),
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
    const totalUserCnt = await this.userService.count();

    const todayRegisterUserCnt = await this.userService.count({
      createdAt: Between(
        serviceNow().startOf('day').toDate(),
        serviceNow().endOf('day').toDate(),
      ),
    });
    const todayLoginUserCnt = await this.userService.count({
      lastLoginAt: Between(
        serviceNow().startOf('day').toDate(),
        serviceNow().endOf('day').toDate(),
      ),
    });

    const thisWeekRegisterUserCnt = await this.userService.count({
      createdAt: Between(
        serviceNow().startOf('isoWeek').toDate(),
        serviceNow().endOf('isoWeek').toDate(),
      ),
    });
    const thisWeekLoginUserCnt = await this.userService.count({
      lastLoginAt: Between(
        serviceNow().startOf('isoWeek').toDate(),
        serviceNow().endOf('isoWeek').toDate(),
      ),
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
