import { Test, TestingModule } from '@nestjs/testing';
import { createMock, DeepMocked } from '@golevelup/ts-jest';
import { ReserveEquipController } from './reserve.equip.controller';
import { ReserveEquipService } from './reserve.equip.service';
import { EquipService } from '../../equip/equip.service';
import { MailService } from '../../../mail/mail.service';

describe('ReserveEquipController public list', () => {
  let controller: ReserveEquipController;
  let reserveEquipService: DeepMocked<ReserveEquipService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReserveEquipController],
      providers: [
        {
          provide: ReserveEquipService,
          useValue: createMock<ReserveEquipService>(),
        },
        { provide: EquipService, useValue: createMock<EquipService>() },
        { provide: MailService, useValue: createMock<MailService>() },
      ],
    }).compile();

    controller = module.get(ReserveEquipController);
    reserveEquipService = module.get(ReserveEquipService);
  });

  it('getAll exposes only the booker name', async () => {
    reserveEquipService.findByFilter.mockResolvedValue([] as any);
    reserveEquipService.joinBooker.mockResolvedValue([] as any);
    reserveEquipService.joinEquips.mockResolvedValue([
      {
        uuid: 'r1',
        title: '행사',
        bookerId: 'user-1',
        phone: '010-1234-5678',
        booker: {
          uuid: 'user-1',
          email: 'user@example.com',
          name: '홍길동',
          userType: 'STUDENT',
          userStatus: 'ACTIVATED',
          lastLoginAt: new Date('2026-12-01'),
        },
        equips: [{ name: '앰프' }],
      },
    ] as any);

    await expect(
      controller.getAll(
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
      ),
    ).resolves.toEqual([
      {
        uuid: 'r1',
        title: '행사',
        booker: { name: '홍길동' },
        equips: [{ name: '앰프' }],
      },
    ]);
  });
});
