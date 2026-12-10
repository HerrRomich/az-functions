import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import 'reflect-metadata';
import { z } from 'zod';

extendZodWithOpenApi(z);
