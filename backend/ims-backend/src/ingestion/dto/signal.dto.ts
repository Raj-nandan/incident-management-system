import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsIn,
  IsDateString,
} from 'class-validator';

export class SignalDto {
  @IsString()
  @IsNotEmpty()
  component_id: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsOptional()
  @IsIn(['P0', 'P1', 'P2', 'P3'])
  severity?: string;

  @IsOptional()
  @IsDateString()
  timestamp?: string;
}
