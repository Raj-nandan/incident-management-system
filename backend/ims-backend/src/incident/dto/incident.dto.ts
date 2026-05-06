import { IsString, IsNotEmpty, IsEnum, IsDateString } from 'class-validator';
import { RootCauseCategory, IncidentStatus } from '@prisma/client';

export class SubmitRcaDto {
  @IsDateString()
  startTime: string;

  @IsDateString()
  endTime: string;

  @IsEnum(RootCauseCategory)
  rootCauseCategory: RootCauseCategory;

  @IsString()
  @IsNotEmpty()
  fixApplied: string;

  @IsString()
  @IsNotEmpty()
  preventionSteps: string;
}

export class TransitionDto {
  @IsEnum(IncidentStatus)
  targetStatus: IncidentStatus;
}
