import { FleetSightMigrationService } from '@fleet-sight/shared/startup/migration.service';
import { StartupService } from '@fleet-sight/shared/startup/startup.service';
import { Logger } from '@herrromich/az-functions';
import { mock, MockProxy } from 'vitest-mock-extended';

describe('StartupService', () => {
  let mockLogger: MockProxy<Logger>;
  let mockMigrationService: MockProxy<FleetSightMigrationService>;

  let startupService: StartupService;

  beforeEach(() => {
    mockLogger = mock<Logger>();
    mockMigrationService = mock<FleetSightMigrationService>();

    startupService = new StartupService(() => mockLogger, mockMigrationService);
  });

  describe('startup', () => {
    it('should perform migration successfully', async () => {
      mockMigrationService.migrateToLatest.mockResolvedValue([
        { migrationName: '2024_01_01_initial_migration', status: 'Success', direction: 'Up' },
        { migrationName: '2024_02_01_first migration', status: 'Success', direction: 'Up' },
      ]);

      await startupService.startup();

      expect(mockLogger.info).toHaveBeenCalledWith('Starting database migrations.');
      expect(mockMigrationService.migrateToLatest).toHaveBeenCalled();
      expect(mockLogger.info).toHaveBeenCalledWith('Successfully completed 2 database migrations.');
      expect(mockLogger.debug).toHaveBeenCalledWith('Successfully completed database migrations.', {
        results: [
          { migrationName: '2024_01_01_initial_migration', status: 'Success', direction: 'Up' },
          { migrationName: '2024_02_01_first migration', status: 'Success', direction: 'Up' },
        ],
      });
    });

    it('should log and rethrow error if migration fails', async () => {
      const migrationError = new Error('Migration failed');
      mockMigrationService.migrateToLatest.mockRejectedValue(migrationError);

      await expect(startupService.startup()).rejects.toThrow(migrationError);

      expect(mockLogger.info).toHaveBeenCalledWith('Starting database migrations.');
      expect(mockMigrationService.migrateToLatest).toHaveBeenCalled();
      expect(mockLogger.error).not.toHaveBeenCalled();
    });
  });
});
