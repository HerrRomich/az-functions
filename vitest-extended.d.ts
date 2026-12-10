import 'vitest';

// jest-extended's own typings depend on the Jest globals, so the matchers used in the repo are declared here.
declare module 'vitest' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface Assertion<R extends void | Promise<void> = void, T = unknown> {
    toThrowWithMessage(type: new (...args: never[]) => unknown, message: string | RegExp): R;
    toBeArrayOfSize(size: number): R;
    toStartWith(prefix: string): R;
    toBeFunction(): R;
    toBeTrue(): R;
  }
}

declare module 'vitest' {
  interface AsymmetricMatchersContaining {
    toBeArrayOfSize(size: number): unknown;
    toStartWith(prefix: string): unknown;
    toBeFunction(): unknown;
    toBeTrue(): unknown;
  }
}
