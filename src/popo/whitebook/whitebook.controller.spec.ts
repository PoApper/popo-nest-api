import { Test, TestingModule } from '@nestjs/testing';
import { WhitebookController } from './whitebook.controller';
import { WhitebookService } from './whitebook.service';
import { createMock, DeepMocked } from '@golevelup/ts-jest';
import { WhitebookDto } from './whitebook.dto';
import { FileService } from 'src/file/file.service';
import { MemoryStoredFile } from 'nestjs-form-data';
import { NestjsFormDataModule } from 'nestjs-form-data';
import { serviceNow } from '../../common/time';
import { Whitebook } from './whitebook.entity';
import { UpdateResult } from 'typeorm';

describe('WhitebookController', () => {
  let controller: WhitebookController;
  let whitebookService: DeepMocked<WhitebookService>;
  let fileService: DeepMocked<FileService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [NestjsFormDataModule],
      controllers: [WhitebookController],
      providers: [
        {
          provide: WhitebookService,
          useValue: createMock<WhitebookService>(),
        },
        {
          provide: FileService,
          useValue: createMock<FileService>(),
        },
      ],
    }).compile();

    controller = module.get<WhitebookController>(WhitebookController);
    whitebookService = module.get(WhitebookService);
    fileService = module.get(FileService);
  });

  const createWhitebookEntityFromDto = (
    dto: WhitebookDto,
    link: string,
  ): Whitebook => {
    const entity = new Whitebook();
    entity.uuid = 'uuid';
    entity.title = dto.title;
    entity.content = dto.content;
    entity.link = link;
    entity.showOnlyLogin = dto.showOnlyLogin;
    entity.clickCount = 0;
    entity.createdAt = new Date();
    entity.updatedAt = new Date();
    return entity;
  };

  const createUpdateResultFromDto = (
    dto: Partial<WhitebookDto>,
    uuid: string,
  ): UpdateResult => ({
    raw: [],
    affected: 1,
    generatedMaps: [{ ...dto, uuid }],
  });

  const generatePdfUrl = (title: string): string =>
    `whitebook/${title}/${serviceNow().format('YYYY-MM-DD/HH:mm:ss')}`;

  it('should be defined', () => {
    expect(controller).toBeDefined();
    expect(whitebookService).toBeDefined();
    expect(fileService).toBeDefined();
  });

  it('should create whitebook with link', async () => {
    const dto: WhitebookDto = {
      title: 'title',
      content: 'content',
      link: 'link',
      showOnlyLogin: false,
    };

    const WhitebookEntity = createWhitebookEntityFromDto(dto, dto.link!);

    whitebookService.save.mockResolvedValue(WhitebookEntity);

    const savedWhitebook = await controller.create(dto);

    expect(savedWhitebook).toEqual(WhitebookEntity);
    expect(whitebookService.save).toHaveBeenCalledWith(dto);
  });

  it('should create whitebook with pdf file', async () => {
    const pdfFile = new MemoryStoredFile();
    const dto: WhitebookDto = {
      title: 'title',
      content: 'content',
      pdfFile: pdfFile,
      showOnlyLogin: false,
    };

    const pdfUrl = generatePdfUrl(dto.title);

    fileService.uploadFile.mockResolvedValue(pdfUrl);

    const WhitebookEntity = createWhitebookEntityFromDto(dto, pdfUrl);

    whitebookService.save.mockResolvedValue(WhitebookEntity);

    const savedWhitebook = await controller.create(dto);

    expect(savedWhitebook).toEqual(WhitebookEntity);
    expect(whitebookService.save).toHaveBeenCalledWith({
      title: dto.title,
      content: dto.content,
      showOnlyLogin: dto.showOnlyLogin,
      link: pdfUrl,
    });
  });

  it('should update whitebook with link', async () => {
    const uuid = 'uuid';
    const dto: WhitebookDto = {
      title: 'updated title',
      content: 'updated content',
      link: 'updated link',
      showOnlyLogin: false,
    };

    const updatedResult = createUpdateResultFromDto(dto, uuid);

    whitebookService.update.mockResolvedValue(updatedResult);

    const updatedWhitebook = await controller.update(uuid, dto);

    expect(updatedWhitebook).toEqual(updatedResult);
    expect(whitebookService.update).toHaveBeenCalledWith(uuid, dto);
  });

  it('should update whitebook with pdf file', async () => {
    const uuid = 'uuid';
    const pdfFile = new MemoryStoredFile();
    const dto: WhitebookDto = {
      title: 'updated title',
      content: 'updated content',
      pdfFile: pdfFile,
      showOnlyLogin: false,
    };

    const pdfUrl = generatePdfUrl(dto.title);

    fileService.uploadFile.mockResolvedValue(pdfUrl);

    const updatedResult = createUpdateResultFromDto(
      {
        title: dto.title,
        content: dto.content,
        link: pdfUrl,
        showOnlyLogin: dto.showOnlyLogin,
      },
      uuid,
    );

    whitebookService.update.mockResolvedValue(updatedResult);

    const updatedWhitebook = await controller.update(uuid, dto);

    expect(updatedWhitebook).toEqual(updatedResult);
    expect(whitebookService.update).toHaveBeenCalledWith(uuid, {
      title: dto.title,
      content: dto.content,
      showOnlyLogin: dto.showOnlyLogin,
      link: pdfUrl,
    });
  });
});
