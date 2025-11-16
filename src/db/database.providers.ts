import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';

export const databaseProviders = [
  {
    provide: 'DATA_SOURCE',
    inject: [ConfigService],
    useFactory: async (configService: ConfigService) => {
      // DEBUG LOGS — verify that .env is loaded correctly
      console.log('===========================================');
      console.log('🔍 DATABASE CONFIG VALUES');
      console.log('DB_HOST:', configService.get('DB_HOST'));
      console.log('DB_PORT:', configService.get('DB_PORT'));
      console.log('DB_USER:', configService.get('DB_USER'));
      console.log('DB_PASSWORD:', configService.get('DB_PASSWORD'));
      console.log('PASSWORD TYPE:', typeof configService.get('DB_PASSWORD'));
      console.log('===========================================');

      const dataSource = new DataSource({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: parseInt(configService.get<string>('DB_PORT') || '5432', 10),
        username: configService.get<string>('DB_USER'),
        password: configService.get<string>('DB_PASSWORD'), // <-- do NOT trim
        database: configService.get<string>('DB_NAME'),

        // automatically load all entities
        entities: [__dirname + '/../**/*.entity{.ts,.js}'],

        synchronize: true,

        // Required for Supabase pooled connection (port 6543)
        ssl: { rejectUnauthorized: false },
      });

      return dataSource.initialize();
    },
  },
];
