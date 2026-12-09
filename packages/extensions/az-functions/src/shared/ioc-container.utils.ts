import { ServiceIdentifier } from 'inversify';

/**
 * Creates a typed service identifier for use with InversifyJS.
 * @param description The description for the service.
 * @returns A symbol that can be used as a service identifier.
 */
export function serviceIdentifier<T>(description: string): ServiceIdentifier<T> {
  return Symbol(description);
}
