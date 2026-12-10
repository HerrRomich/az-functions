import { AsyncLocalStorage } from 'node:async_hooks';
import { mock, MockProxy } from 'vitest-mock-extended';
import { BasePlatformContextManager } from './platform-context.manager';
import { PlatformContext } from './platform-context.model';

vi.mock('node:async_hooks', () => ({
  AsyncLocalStorage: vi.fn(),
}));

describe('BasePlatformContextManager', () => {
  let mockStorage: MockProxy<AsyncLocalStorage<any>>;
  let subject: BasePlatformContextManager;

  beforeEach(() => {
    mockStorage = mock<AsyncLocalStorage<any>>();
    vi.mocked(AsyncLocalStorage).mockImplementation(function () {
      return mockStorage;
    });
    subject = new BasePlatformContextManager();
  });

  it('should run callback with provided platform invocationContext and return its result', () => {
    const mockContext = mock<PlatformContext>();
    const mockCallBack = vi.fn(() => {
      expect(subject.active()).toBe(mockContext);
      return 'result';
    });

    mockStorage.getStore.mockReturnValue(mockContext);
    mockStorage.run.mockImplementation((_: any, callback: () => any) => callback());

    const result = subject.runWith(mockContext, mockCallBack);

    expect(mockStorage.run).toHaveBeenCalledWith(mockContext, expect.any(Function));
    expect(mockStorage.getStore).toHaveBeenCalled();
    expect(mockCallBack).toHaveBeenCalled();
    expect(result).toBe('result');
  });
});
