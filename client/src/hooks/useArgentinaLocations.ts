import { useState, useEffect } from 'react';

interface Provincia {
  nombre: string;
  ciudades: string[];
}

interface LocationsData {
  provincias: Provincia[];
}

export const useArgentinaLocations = () => {
  const [locations, setLocations] = useState<LocationsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadLocations = async () => {
      try {
        const response = await import('../assets/data/locations.json');
        setLocations(response.default);
      } catch (err) {
        setError('Error al cargar las ubicaciones');
        console.error('Error loading locations:', err);
      } finally {
        setLoading(false);
      }
    };

    loadLocations();
  }, []);

  const getProvincias = () => {
    if (!locations) return [];
    return locations.provincias.map(prov => ({
      value: prov.nombre.toLowerCase().replace(/\s+/g, '-'),
      label: prov.nombre
    }));
  };

  const getCiudadesByProvincia = (provinciaNombre: string) => {
    if (!locations) return [];
    
    const provincia = locations.provincias.find(
      prov => prov.nombre.toLowerCase().replace(/\s+/g, '-') === provinciaNombre
    );
    
    return provincia ? provincia.ciudades.map(ciudad => ({
      value: ciudad.toLowerCase().replace(/\s+/g, '-'),
      label: ciudad
    })) : [];
  };

  return {
    locations,
    loading,
    error,
    getProvincias,
    getCiudadesByProvincia
  };
};