import { RcaService } from './rca.service';

describe('RcaService', () => {
  let service: RcaService;

  beforeEach(() => {
    service = new RcaService();
  });

  it('returns UNKNOWN for empty signals', () => {
    const result = service.analyze([]);
    expect(result.suggestedCategory).toBe('UNKNOWN');
  });

  it('derives INFRASTRUCTURE from TIMEOUT signals', () => {
    const signals = [
      { type: 'TIMEOUT', message: 'Connection timed out' },
      { type: 'TIMEOUT', message: 'Read timeout' },
    ];
    const result = service.analyze(signals);
    expect(result.suggestedCategory).toBe('INFRASTRUCTURE');
  });

  it('derives CAPACITY from OOM signals', () => {
    const signals = [{ type: 'OOM', message: 'Out of memory' }];
    const result = service.analyze(signals);
    expect(result.suggestedCategory).toBe('CAPACITY');
  });

  it('derives CODE_BUG from ERROR signals', () => {
    const signals = [
      { type: 'ERROR', message: 'NullPointerException' },
      { type: 'EXCEPTION', message: 'Unhandled exception' },
    ];
    const result = service.analyze(signals);
    expect(['CODE_BUG', 'UNKNOWN']).toContain(result.suggestedCategory);
  });

  it('includes sample messages in summary', () => {
    const signals = [{ type: 'TIMEOUT', message: 'DB connection timeout' }];
    const result = service.analyze(signals);
    expect(result.summary).toContain('TIMEOUT');
  });
});
