import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';

vi.mock('@asteasolutions/zod-to-openapi');

describe('init', () => {
  it('should extend zod with openapi', async () => {
    await import('./init');

    expect(extendZodWithOpenApi).toHaveBeenCalledWith(z);
  });
});
