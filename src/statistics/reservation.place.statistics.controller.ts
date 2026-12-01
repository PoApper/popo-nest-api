import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';

import { parseServiceDate, serviceNow } from '../common/time';
import { inDateRange, inServiceRange } from '../common/date-range';
import { ReservePlaceService } from '../popo/reservation/place/reserve.place.service';
import { Public } from '../common/public-guard.decorator';

@ApiTags('Statistics - Reservation Place')
@Controller('statistics/reservation/place')
export class ReservationPlaceStatisticsController {
  constructor(private readonly reservePlaceService: ReservePlaceService) {}

  @Public()
  @ApiOperation({
    summary: '기간 별 장소예약 통계',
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
  async getPlaceReservationCounts(@Query() query) {
    const query_start = parseServiceDate(query.start);
    const query_end = parseServiceDate(query.end);

    const data = {};
    const query_idx = query_start;

    while (query_idx.isBefore(query_end)) {
      const target_month = query_idx.format('YYYY-MM');
      const target_start = query_idx.toDate();
      const target_end = query_idx.add(1, 'M').toDate();

      data[target_month] = await this.reservePlaceService.count({
        createdAt: inDateRange(target_start, target_end),
      });
    }

    return {
      label: 'place',
      data: data,
    };
  }

  @Public()
  @ApiOperation({
    summary: '전체 예약 수, 오늘 예약 수, 이번주 예약 수',
  })
  @Get('count')
  async countInfo() {
    const now = serviceNow();
    const totalReservationCnt = await this.reservePlaceService.count();

    const todayReservationCnt = await this.reservePlaceService.count({
      createdAt: inServiceRange('day', now),
    });

    const thisWeekReservationCnt = await this.reservePlaceService.count({
      createdAt: inServiceRange('isoWeek', now),
    });

    return {
      totalReservationCnt,
      todayReservationCnt,
      thisWeekReservationCnt,
    };
  }
}
