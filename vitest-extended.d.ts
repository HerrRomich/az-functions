import 'vitest';

declare module 'vitest' {
  interface Assertion<R, T> {
    toBeArrayOfSize(size: number): R;
    toBeFunction(this: Assertion<R, T>): R;
    toStartWith(prefix: string): R;
    toThrowWithMessage(
      type: (new (...args: never[]) => { message: string }) | ((...args: never[]) => { message: string }),
      message: string | RegExp,
    ): R;
  }

  interface AsymmetricMatchersContaining {
    toBeArrayOfSize(size: number): unknown;
    toStartWith(prefix: string): unknown;
  }
}
