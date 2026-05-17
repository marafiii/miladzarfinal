import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { UploadMediaCommand } from '../services/commands/upload-media/upload-media.command.js';

@Injectable()
export class UploadMediaUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(
    buffer: Buffer,
    originalName: string,
    mimeType: string,
    size: number,
    context: string,
    contextId: string,
    altText: string | null = null,
  ) {
    return this.commandBus.execute(
      new UploadMediaCommand(buffer, originalName, mimeType, size, context, contextId, altText),
    );
  }
}
