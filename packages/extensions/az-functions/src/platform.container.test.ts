import {
  AsyncLocalStoragePlatformContextManager,
  DefaultPlatformContextProvider,
  PLATFORM_CONTEXT_MANAGER,
  PLATFORM_CONTEXT_PROVIDER,
} from 'context';
import { BindInWhenOnFluentSyntax, BindToFluentSyntax, Container, ContainerModule } from 'inversify';
import { LoggerConfiguration, provideLoggerModule } from 'logger';
import { SecurityContext } from 'security';
import { mock, MockProxy } from 'vitest-mock-extended';
import { providePlatformContainer } from './platform.container';

vi.mock('inversify', async () => {
  const original = await vi.importActual<typeof import('inversify')>('inversify');
  return {
    ...original,
    Container: vi.fn(),
  };
});

vi.mock('logger');

describe('providePlatformContainer', () => {
  let mockContainer: MockProxy<Container>;
  let mockFluentSyntax: MockProxy<BindToFluentSyntax<unknown>>;
  let mockOnFluentSyntax: MockProxy<BindInWhenOnFluentSyntax<unknown>>;
  let mockLoggerModule: ContainerModule;

  beforeEach(() => {
    mockContainer = mock<Container>();
    mockFluentSyntax = mock<BindToFluentSyntax<unknown>>();
    mockOnFluentSyntax = mock<BindInWhenOnFluentSyntax<unknown>>();
    mockLoggerModule = mock<ContainerModule>();

    vi.mocked(Container).mockImplementation(function () {
      return mockContainer;
    });
    vi.mocked(provideLoggerModule).mockReturnValue(mockLoggerModule);
    mockContainer.bind.mockReturnValue(mockFluentSyntax);
    mockFluentSyntax.to.mockReturnValue(mockOnFluentSyntax);
    mockFluentSyntax.toSelf.mockReturnValue(mockOnFluentSyntax);
  });

  it('should create container with singleton scope', () => {
    providePlatformContainer(undefined);

    expect(Container).toHaveBeenCalledWith({ defaultScope: 'Singleton' });
  });

  it('should bind PLATFORM_CONTEXT_MANAGER to AsyncLocalStoragePlatformContextManager', () => {
    providePlatformContainer(undefined);

    expect(mockContainer.bind).toHaveBeenCalledWith(PLATFORM_CONTEXT_MANAGER);
    expect(mockFluentSyntax.to).toHaveBeenCalledWith(AsyncLocalStoragePlatformContextManager);
  });

  it('should load logger module with provided configuration', () => {
    const loggerConfig = { level: 'info' } as unknown as LoggerConfiguration;

    providePlatformContainer(loggerConfig);

    expect(provideLoggerModule).toHaveBeenCalledWith(loggerConfig);
    expect(mockContainer.loadSync).toHaveBeenCalledWith(mockLoggerModule);
  });

  it('should load logger module with undefined configuration', () => {
    providePlatformContainer(undefined);

    expect(provideLoggerModule).toHaveBeenCalledWith(undefined);
    expect(mockContainer.loadSync).toHaveBeenCalledWith(mockLoggerModule);
  });

  it('should eagerly resolve PLATFORM_CONTEXT_MANAGER', () => {
    providePlatformContainer(undefined);

    expect(mockContainer.get).toHaveBeenCalledWith(PLATFORM_CONTEXT_MANAGER);
  });

  it('should bind SecurityContext to self', () => {
    providePlatformContainer(undefined);

    expect(mockContainer.bind).toHaveBeenCalledWith(SecurityContext);
    expect(mockFluentSyntax.toSelf).toHaveBeenCalled();
  });

  it('should bind PLATFORM_CONTEXT_PROVIDER to DefaultPlatformContextProvider', () => {
    providePlatformContainer(undefined);

    expect(mockContainer.bind).toHaveBeenCalledWith(PLATFORM_CONTEXT_PROVIDER);
    expect(mockFluentSyntax.to).toHaveBeenCalledWith(DefaultPlatformContextProvider);
  });

  it('should return the platform container', () => {
    const result = providePlatformContainer(undefined);

    expect(result).toBe(mockContainer);
  });
});
