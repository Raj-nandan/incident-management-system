import {
  Injectable,
  OnModuleInit,
  OnModuleDestroy,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { connect, Connection, connection } from 'mongoose';

@Injectable()
export class MongoService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MongoService.name);
  private conn: Connection;

  constructor(private readonly config: ConfigService) {}

  async onModuleInit() {
    const uri = this.config.get<string>('MONGODB_URI');
    let retries = 5;
    while (retries > 0) {
      try {
        await connect(uri);
        this.conn = connection;
        this.logger.log('Connected to MongoDB');
        return;
      } catch (err) {
        retries--;
        this.logger.warn(
          `MongoDB connection failed. Retries left: ${retries}. Error: ${err.message}`,
        );
        if (retries === 0) throw err;
        await new Promise((r) => setTimeout(r, 3000));
      }
    }
  }

  getConnection(): Connection {
    return this.conn;
  }

  async onModuleDestroy() {
    await connection.close();
  }
}
