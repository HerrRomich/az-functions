import { serviceIdentifier } from '@herrromich/az-functions';
import { Migration } from 'kysely/migration';

export const MIGRATION = serviceIdentifier<IFleetSightMigration>('FleetSight.Migration');

export interface IFleetSightMigration extends Migration {
  readonly name: string;
}
