import { Injectable, OnModuleInit } from '@nestjs/common';
import { RedisService } from '../shared/redis/redis.service';

@Injectable()
export class ProcessorService implements OnModuleInit {
  constructor(private readonly redisService: RedisService) {}

  async onModuleInit() {
    this.startConsumer();
  }

  async startConsumer() {
    // Duplicate the client because XREAD BLOCK will block the connection
    const redis = this.redisService.getClient().duplicate();

    const stream = 'signals_stream';

    while (true) {
      try {
        const response = await redis.xread(
          'BLOCK',
          0,
          'STREAMS',
          stream,
          '$'
        );

        if (response) {
          const [_, messages] = response[0];

          for (const message of messages) {
            const [id, fields] = message;

            const dataIndex = fields.indexOf('data');
            const payload = JSON.parse(fields[dataIndex + 1]);

            console.log('Received signal:', payload);

            await this.handleSignal(payload);
          }
        }
      } catch (err) {
        console.error('Processor error:', err instanceof Error ? err.message : String(err));
      }
    }
  }

  async handleSignal(payload: any) {
    // Placeholder for now
    console.log('Processing signal:', payload);
  }
}