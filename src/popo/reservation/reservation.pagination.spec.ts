import { createMock } from '@golevelup/ts-jest';
import { DataSource, Repository } from 'typeorm';
import {
  normalizeReservationPagination,
  RESERVATION_LIST_MAX_TAKE,
} from './reservation.pagination';
import { ReserveEquipService } from './equip/reserve.equip.service';
import { ReserveEquip } from './equip/reserve.equip.entity';
import { ReservePlaceService } from './place/reserve.place.service';
import { ReservePlace } from './place/reserve.place.entity';
import { UserService } from '../user/user.service';
import { EquipService } from '../equip/equip.service';
import { PlaceService } from '../place/place.service';

describe('normalizeReservationPagination', () => {
  it('caps lists at 500 rows', () => {
    expect(RESERVATION_LIST_MAX_TAKE).toBe(500);
  });

  it.each([
    [{}, { skip: 0, take: RESERVATION_LIST_MAX_TAKE }],
    [
      { take: undefined, skip: undefined },
      { skip: 0, take: RESERVATION_LIST_MAX_TAKE },
    ],
    [
      { take: null, skip: null },
      { skip: 0, take: RESERVATION_LIST_MAX_TAKE },
    ],
    [
      { take: '10', skip: '20' },
      { skip: 20, take: 10 },
    ],
    [
      { take: 10.7, skip: 3.2 },
      { skip: 3, take: 10 },
    ],
    [{ take: '100000' }, { skip: 0, take: RESERVATION_LIST_MAX_TAKE }],
    [{ take: 0 }, { skip: 0, take: RESERVATION_LIST_MAX_TAKE }],
    [
      { take: -5, skip: -5 },
      { skip: 0, take: RESERVATION_LIST_MAX_TAKE },
    ],
    [
      { take: 'abc', skip: 'abc' },
      { skip: 0, take: RESERVATION_LIST_MAX_TAKE },
    ],
    [{ take: 'Infinity' }, { skip: 0, take: RESERVATION_LIST_MAX_TAKE }],
  ])('%j -> %j', (input, expected) => {
    expect(normalizeReservationPagination(input)).toEqual(expected);
  });
});

describe('reservation lists are always capped', () => {
  it('equip findByFilter caps an unbounded request', async () => {
    const repo = createMock<Repository<ReserveEquip>>();
    repo.find.mockResolvedValue([]);
    const service = new ReserveEquipService(
      repo,
      createMock<UserService>(),
      createMock<EquipService>(),
      createMock<DataSource>(),
    );

    await service.findByFilter({}, {});

    expect(repo.find).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 0, take: RESERVATION_LIST_MAX_TAKE }),
    );
  });

  it('equip findByFilter keeps a smaller take and the skip', async () => {
    const repo = createMock<Repository<ReserveEquip>>();
    repo.find.mockResolvedValue([]);
    const service = new ReserveEquipService(
      repo,
      createMock<UserService>(),
      createMock<EquipService>(),
      createMock<DataSource>(),
    );

    await service.findByFilter({}, { skip: '40', take: '20' });

    expect(repo.find).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 40, take: 20 }),
    );
  });

  describe('place lookups by place name', () => {
    let repo: ReturnType<typeof createMock<Repository<ReservePlace>>>;
    let service: ReservePlaceService;

    beforeEach(() => {
      repo = createMock<Repository<ReservePlace>>();
      repo.find.mockResolvedValue([]);
      const placeService = createMock<PlaceService>();
      placeService.findOneByName.mockResolvedValue({ uuid: 'place-1' } as any);
      service = new ReservePlaceService(
        repo,
        createMock<UserService>(),
        placeService,
        createMock<DataSource>(),
      );
    });

    it('findAllByPlaceName', async () => {
      await service.findAllByPlaceName('회의실');

      expect(repo.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { placeId: 'place-1' },
          take: RESERVATION_LIST_MAX_TAKE,
        }),
      );
    });

    it('findAllByPlaceNameAndDate', async () => {
      await service.findAllByPlaceNameAndDate('회의실', '20261203');

      expect(repo.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { placeId: 'place-1', date: '20261203' },
          take: RESERVATION_LIST_MAX_TAKE,
        }),
      );
    });
  });
});
