import { Test, TestingModule } from '@nestjs/testing';
import { ReservePlaceController } from './reserve.place.controller';
import { ReservePlaceService } from './reserve.place.service';
import { PlaceService } from '../../place/place.service';
import { MailService } from '../../../mail/mail.service';
import { createMock, DeepMocked } from '@golevelup/ts-jest';

describe('ReservePlaceController (mail integration)', () => {
  let controller: ReservePlaceController;
  let reservePlaceService: DeepMocked<ReservePlaceService>;
  let placeService: DeepMocked<PlaceService>;
  let mailService: DeepMocked<MailService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReservePlaceController],
      providers: [
        {
          provide: ReservePlaceService,
          useValue: createMock<ReservePlaceService>(),
        },
        { provide: PlaceService, useValue: createMock<PlaceService>() },
        { provide: MailService, useValue: createMock<MailService>() },
      ],
    }).compile();

    controller = module.get(ReservePlaceController);
    reservePlaceService = module.get(ReservePlaceService);
    placeService = module.get(PlaceService);
    mailService = module.get(MailService);
  });

  it('should send emails to staff and booker when reservation is created', async () => {
    const user = { uuid: 'u1', email: 'booker@example.com' } as any;
    const dto = {
      placeId: 'p1',
      date: '20240101',
      startTime: '1000',
      endTime: '1100',
      title: '회의',
    } as any;
    const place = {
      uuid: 'p1',
      name: '회의실',
      staffEmail: 'staff@example.com',
    } as any;
    const saved = { uuid: 'r1', ...dto, bookerId: user.uuid } as any;

    placeService.findOneByUuidOrFail.mockResolvedValue(place);
    reservePlaceService.checkReservationPossible.mockResolvedValue(true as any);
    reservePlaceService.save.mockResolvedValue(saved);
    placeService.updateReservationCountByDelta.mockResolvedValue(undefined);
    mailService.sendPlaceReserveCreateMailToStaff.mockResolvedValue(undefined);
    mailService.sendPlaceReserveCreateMailToBooker.mockResolvedValue(undefined);

    const result = await controller.createWithNameAndId(user, dto);

    expect(result).toBe(saved);
    expect(mailService.sendPlaceReserveCreateMailToStaff).toHaveBeenCalledWith(
      place.staffEmail,
      place,
      saved,
    );
    expect(mailService.sendPlaceReserveCreateMailToBooker).toHaveBeenCalledWith(
      user.email,
      place,
      saved,
    );
  });

  it('should load booker and place relations in the reservation list query', async () => {
    const reservations = [{ uuid: 'r1' }] as any;
    reservePlaceService.findAllWithRelations.mockResolvedValue(reservations);

    const result = await controller.getAll(undefined, undefined, 0, 10);

    expect(result).toEqual([{ uuid: 'r1' }]);
    expect(reservePlaceService.findAllWithRelations).toHaveBeenCalledWith(
      {
        status: undefined,
        date: undefined,
        placeId: undefined,
        bookerId: undefined,
        title: undefined,
        startDate: undefined,
        endDate: undefined,
        orderBy: undefined,
        orderDirection: undefined,
      },
      { skip: 0, take: 10 },
    );
    expect(reservePlaceService.joinBooker).not.toHaveBeenCalled();
    expect(reservePlaceService.joinPlace).not.toHaveBeenCalled();
  });

  describe('public reservation lists expose only the booker name', () => {
    const booker = {
      uuid: 'user-1',
      email: 'user@example.com',
      name: '홍길동',
      userType: 'STUDENT',
      userStatus: 'ACTIVATED',
      createdAt: new Date('2026-01-01'),
      lastLoginAt: new Date('2026-12-01'),
    };
    const reservation = () =>
      ({
        uuid: 'r1',
        title: '회의',
        date: '20261203',
        bookerId: 'user-1',
        phone: '010-1234-5678',
        booker: { ...booker },
      }) as any;
    const expected = {
      uuid: 'r1',
      title: '회의',
      date: '20261203',
      booker: { name: '홍길동' },
    };

    it('getAll', async () => {
      reservePlaceService.findAllWithRelations.mockResolvedValue([
        reservation(),
      ]);

      await expect(
        controller.getAll(undefined, undefined, 0, 10),
      ).resolves.toEqual([expected]);
    });

    it('checkByPlaceName', async () => {
      reservePlaceService.findAllByPlaceName.mockResolvedValue([] as any);
      reservePlaceService.joinBooker.mockResolvedValue([reservation()]);

      await expect(
        controller.checkByPlaceName('회의실', '20261203'),
      ).resolves.toEqual([expected]);
    });

    it('checkByPlaceNameAndDate', async () => {
      reservePlaceService.findAllByPlaceNameAndDate.mockResolvedValue(
        [] as any,
      );
      reservePlaceService.joinBooker.mockResolvedValue([reservation()]);

      await expect(
        controller.checkByPlaceNameAndDate('회의실', '20261203'),
      ).resolves.toEqual([expected]);
    });
  });
});
