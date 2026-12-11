import { regions } from '../config/regions';
import type { Person } from '../types';

export function RegionFields({
  value,
  change,
}: {
  value: Pick<Person, 'region' | 'commune'>;
  change: (value: Pick<Person, 'region' | 'commune'>) => void;
}) {
  const communes =
    regions.find((region) => region.id === value.region)?.communes || [];
  return (
    <div className="form-columns">
      <label>
        Región
        <select
          aria-label="Región"
          value={value.region}
          onChange={(event) =>
            change({ region: event.target.value, commune: '' })
          }
        >
          <option value="">Sin seleccionar</option>
          {regions.map((region) => (
            <option key={region.id} value={region.id}>
              {region.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Comuna
        <select
          aria-label="Comuna"
          disabled={!value.region}
          value={value.commune}
          onChange={(event) =>
            change({ region: value.region, commune: event.target.value })
          }
        >
          <option value="">Sin seleccionar</option>
          {communes.map((commune) => (
            <option key={commune}>{commune}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
