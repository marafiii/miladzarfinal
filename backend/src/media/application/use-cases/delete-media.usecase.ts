import { Injectable } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { DeleteMediaCommand } from '../services/commands/delete-media/delete-media.command.js';

@Injectable()
export class DeleteMediaUsecase {
  constructor(private readonly commandBus: CommandBus) {}

  execute(id: string) {
    return this.commandBus.execute(new DeleteMediaCommand(id));
  }
}
