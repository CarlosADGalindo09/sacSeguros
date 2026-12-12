//EN LAS PRUEBAS NO SE PROGRAMA NINGUNA TAREA (ADEMAS, @nestjs/schedule 12 ES ESM Y JEST NO LO PUEDE CARGAR)
import { Module } from '@nestjs/common';

@Module({})
export class ScheduleModule {
  static forRoot() {
    return { module: ScheduleModule };
  }
}

export const Cron = (): MethodDecorator => () => undefined;
export const Interval = Cron;
export const Timeout = Cron;
export const CronExpression: Record<string, string> = {};
