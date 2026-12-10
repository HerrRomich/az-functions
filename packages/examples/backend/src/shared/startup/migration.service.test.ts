import { AppConfig } from '@fleet-sight/shared/app-config';
import { getPartialFixture } from '@utilities/test-utilities';
import { Migrator } from 'kysely/migration';
import { mock, MockProxy } from 'vitest-mock-extended';
import { FleetSightDatasource } from '../persistence';
import { FleetSightMigrationProvider } from './migration.provider';
import { FleetSightMigrationService, MigrationError } from './migration.service';

const { mockMigrator } = vi.hoisted(() => ({
  mockMigrator: {
    migrateToLatest: vi.fn(),
  },
}));

vi.mock('kysely/migration', async () => {
  const actualKysely = await vi.importActual<typeof import('kysely/migration')>('kysely/migration');
  return {
    ...actualKysely,
    Migrator: vi.fn(
      class {
        migrateToLatest = mockMigrator.migrateToLatest;
      },
    ),
  };
});

describe('Migration service', () => {
  let mockDataSource: MockProxy<FleetSightDatasource>;
  let mockMigrationProvider: MockProxy<FleetSightMigrationProvider>;
  let subject: FleetSightMigrationService;

  beforeEach(() => {
    mockDataSource = mock<FleetSightDatasource>();
    mockMigrationProvider = mock<FleetSightMigrationProvider>();

    const testAppConfig = getPartialFixture<AppConfig>({
      persistence: {
        schema: 'test-schema',
      },
    });
    subject = new FleetSightMigrationService(testAppConfig, mockDataSource, mockMigrationProvider);
  });

  describe('migrateToLatest', () => {
    beforeEach(() => {
      mockMigrator.migrateToLatest.mockReset();
    });

    it('should call migrator to migrate to latest', async () => {
      mockMigrator.migrateToLatest.mockResolvedValue({ error: undefined });

      await subject.migrateToLatest();

      expect(Migrator).toHaveBeenCalledWith({
        db: mockDataSource,
        provider: mockMigrationProvider,
        migrationTableSchema: 'test-schema',
      });
      expect(mockMigrator.migrateToLatest).toHaveBeenCalled();
    });

    it('should throw MigrationError if migration fails', async () => {
      const migrationError = new Error('Migration failed');
      mockMigrator.migrateToLatest.mockResolvedValue({ error: migrationError });

      await expect(subject.migrateToLatest()).rejects.toThrowWithMessage(MigrationError, 'Migration is failed');

      expect(Migrator).toHaveBeenCalledWith({
        db: mockDataSource,
        provider: mockMigrationProvider,
        migrationTableSchema: 'test-schema',
      });
      expect(mockMigrator.migrateToLatest).toHaveBeenCalled();
    });
  });
});
