import { Logger, LOGGER_FACTORY } from '@herrromich/az-functions';
import { registerDataSource } from '@herrromich/transaction-manager';
import { getPartialFixture } from '@utilities/test-utilities';
import { Container } from 'inversify';
import {
  CamelCasePlugin,
  CompiledQuery,
  DatabaseConnection,
  Kysely,
  KyselyConfig,
  Logger as KyselyLogger,
  PostgresDialect,
} from 'kysely';
import { Pool } from 'pg';
import { mock, MockProxy } from 'vitest-mock-extended';
import { APP_CONFIG } from '../../app-config';
import { IFleetSightDatabase } from '../database';
import { DB_FACTORY, FleetSightDatasource, KYSELY_DIALECT_FACTORY, PersistenceModule, PG_POOL_PROVIDER } from './index';
import { initPersistence } from './init';

vi.mock('pg', async () => ({
  ...(await vi.importActual<typeof import('pg')>('pg')),
  Pool: vi.fn(),
}));
vi.mock('@herrromich/transaction-manager', async () => {
  const originalModule = await vi.importActual<typeof import('@herrromich/transaction-manager')>(
    '@herrromich/transaction-manager',
  );
  return {
    ...originalModule,
    registerDataSource: vi.fn(),
  };
});
vi.mock('kysely', async () => ({
  ...(await vi.importActual<typeof import('kysely')>('kysely')),
  Kysely: vi.fn(),
  PostgresDialect: vi.fn(),
  CamelCasePlugin: vi.fn(),
  CompiledQuery: { raw: vi.fn() },
}));
vi.mock('./init', async () => ({
  initPersistence: vi.fn(),
}));

describe('PersistenceModule', () => {
  let mockLogger: MockProxy<Logger>;
  let container: Container;

  beforeEach(() => {
    container = new Container({ defaultScope: 'Singleton' });
    container.bind(APP_CONFIG).toConstantValue({
      persistence: {
        connectionString: 'test-connection-string',
        secureConnection: true,
        schema: 'test-schema',
      },
      eventHubNamespace: 'test.servicebus.windows.net',
      apiClientId: '00000000-0000-4000-8000-000000000001',
      tenantId: '00000000-0000-4000-8000-000000000002',
    });
    container.loadSync(PersistenceModule);

    mockLogger = mock<Logger>();
    container.bind(LOGGER_FACTORY).toFactory(() => () => mockLogger);
  });

  it('should configure pg Pool with correct parameters', () => {
    const mockPool = mock<Pool>();
    vi.mocked(Pool).mockImplementation(function () {
      return mockPool;
    });

    const poolProvider = container.get(PG_POOL_PROVIDER);
    const pool = poolProvider();

    expect(Pool).toHaveBeenCalledWith({
      connectionString: 'test-connection-string',
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
      ssl: true,
    });
    expect(pool).toBe(mockPool);
  });

  it('should provide Postgrees Dialect with correct search_path onCreateConnection', async () => {
    const mockPostgresDialect = mock<PostgresDialect>();
    vi.mocked(PostgresDialect).mockImplementation(function () {
      return mockPostgresDialect;
    });
    const mockPool = mock<Pool>();
    container.rebindSync(PG_POOL_PROVIDER).toFactory(() => () => {
      return mockPool;
    });

    const dbFactory = container.get(KYSELY_DIALECT_FACTORY);
    const dialect = dbFactory();

    expect(PostgresDialect).toHaveBeenCalledWith({
      pool: mockPool,
      onCreateConnection: expect.any(Function),
    });
    expect(dialect).toBe(mockPostgresDialect);

    const mockConnection = mock<DatabaseConnection>();
    const onCreateConnection = vi.mocked(PostgresDialect).mock.calls[0]![0].onCreateConnection!;
    expect(initPersistence).not.toHaveBeenCalled();
    await onCreateConnection(mockConnection);
    expect(initPersistence).toHaveBeenCalledWith(mockConnection, 'test-schema');
  });

  it('should provide Kysely instance', async () => {
    const mockPostgresDialect = mock<PostgresDialect>();
    container.rebindSync(KYSELY_DIALECT_FACTORY).toFactory(() => () => mockPostgresDialect);
    const mockPlugin = mock<CamelCasePlugin>();
    vi.mocked(CamelCasePlugin).mockImplementation(function () {
      return mockPlugin;
    });
    const mockKysely = mock<Kysely<unknown>>();
    vi.mocked(Kysely).mockImplementation(function () {
      return mockKysely;
    });

    const dbFactory = container.get(DB_FACTORY);
    const database = dbFactory();

    expect(CamelCasePlugin).toHaveBeenCalled();
    expect(Kysely).toHaveBeenCalledWith({
      dialect: mockPostgresDialect,
      plugins: [mockPlugin],
      log: expect.any(Function),
    });
    expect(database).toBe(mockKysely);

    const logFunction = (vi.mocked(Kysely).mock.calls[0]![0] as KyselyConfig).log! as KyselyLogger;
    await logFunction({
      level: 'query',
      query: getPartialFixture<CompiledQuery>({ sql: 'SELECT 1', parameters: [] }),
      queryDurationMillis: 10,
    });
    expect(mockLogger.debug).toHaveBeenCalledWith('Kysely query.', {
      query: 'SELECT 1',
      parameters: [],
    });
    expect(mockLogger.silly).toHaveBeenCalledWith('Kysely query details:', {
      query: { sql: 'SELECT 1', parameters: [] },
      duration: '10ms',
    });
    const queryError = new Error('Test error');
    await logFunction({
      level: 'error',
      error: queryError,
      query: getPartialFixture<CompiledQuery>({ sql: 'SELECT 1', parameters: [] }),
      queryDurationMillis: 10,
    });
    expect(mockLogger.error).toHaveBeenCalledWith('Kysely query error', {
      error: queryError,
      query: { sql: 'SELECT 1', parameters: [] },
      durationMillis: '10ms',
    });
  });

  it('should register DataSource with Kysely factory', () => {
    const mockKysely = mock<Kysely<IFleetSightDatabase>>();
    container.rebindSync(DB_FACTORY).toFactory(() => () => mockKysely);
    const mockDataSource = mock<FleetSightDatasource>();
    vi.mocked(registerDataSource).mockReturnValueOnce(mockDataSource as any);

    const dataSource = container.get(FleetSightDatasource);

    expect(registerDataSource).toHaveBeenCalledWith(expect.any(Function));
    expect(dataSource).toBe(mockDataSource);

    const dataSourceFactory = vi.mocked(registerDataSource).mock.calls[0]![0];
    const resultKysely = dataSourceFactory();
    expect(resultKysely).toBe(mockKysely);
  });
});
