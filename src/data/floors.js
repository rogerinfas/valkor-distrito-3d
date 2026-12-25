/**
 * Deterministic architectural floorplate & apartment unit generator
 * for each of the 10 VALKOR DISTRITO towers (matching real 12.59m × 23.10m footprint).
 */

export const UNIT_STATUS = {
  available: { id: 'available', label: 'Disponible', color: '#1F805E', hex: 0x26966f },
  reserved: { id: 'reserved', label: 'Reservado', color: '#C27423', hex: 0xd48533 },
  sold: { id: 'sold', label: 'Vendido', color: '#7A8394', hex: 0x7a8394 },
};

// Footprint dimensions in meters (matching actual exported Blender meshes)
export const PLATE_W = 12.6; // X: -6.3 .. +6.3
export const PLATE_D = 23.1; // Z: -11.55 .. +11.55

/**
 * Generates exact architectural room layouts for a floorplate.
 * Coordinate system: x in [0, PLATE_W], z in [0, PLATE_D]
 */
function buildStandardUnits(tower, floorNum) {
  // 4 units around central core (x: 4.5..8.1, z: 9.0..14.1)
  // Top half (z: 0..10.5): Unit A (left) & Unit B (right)
  // Bottom half (z: 12.6..23.1): Unit D (left) & Unit C (right)
  const floorMult = 1 + (floorNum - 1) * 0.015;
  const seedBase = tower.floors * 31 + floorNum * 17;

  const pickStatus = (offset) => {
    const v = (seedBase + offset * 29) % 10;
    if (tower.statusId === 'ready') {
      if (v < 2) return 'available';
      if (v < 4) return 'reserved';
      return 'sold';
    }
    if (tower.statusId === 'last') {
      if (v < 3) return 'available';
      if (v < 5) return 'reserved';
      return 'sold';
    }
    if (v < 6) return 'available';
    if (v < 8) return 'reserved';
    return 'sold';
  };

  const prefix = `${floorNum < 10 ? '0' : ''}${floorNum}`;

  return [
    {
      id: `${tower.id}-f${floorNum}-A`,
      code: `${prefix}01-A`,
      letter: 'A',
      name: 'Residencia Esquina Norte',
      beds: 2,
      baths: 2,
      parking: 2,
      totalArea: 118,
      coveredArea: 102,
      terraceArea: 16,
      orientation: 'Norte · Vista Parque',
      status: pickStatus(1),
      price: Math.round(118 * tower.pricePerSqm * floorMult),
      bounds: { x: 0.3, z: 0.3, w: 5.9, d: 10.6 },
      rooms: [
        { id: 'terrace', name: 'Terraza', area: 16, type: 'terrace', x: 0.3, z: 0.3, w: 5.9, d: 2.1 },
        { id: 'living', name: 'Sala · Comedor', area: 34, type: 'living', x: 0.3, z: 2.4, w: 5.9, d: 3.6 },
        { id: 'kitchen', name: 'Cocina', area: 12, type: 'kitchen', x: 3.6, z: 6.0, w: 2.6, d: 2.3 },
        { id: 'master', name: 'Dorm. Principal', area: 22, type: 'bedroom', x: 0.3, z: 6.0, w: 3.3, d: 4.9 },
        { id: 'bath1', name: 'Baño Principal', area: 7, type: 'bath', x: 3.6, z: 8.3, w: 2.6, d: 2.6 },
      ],
    },
    {
      id: `${tower.id}-f${floorNum}-B`,
      code: `${prefix}02-B`,
      letter: 'B',
      name: 'Suite Ejecutiva Bulevar',
      beds: 1,
      baths: 1.5,
      parking: 1,
      totalArea: 84,
      coveredArea: 72,
      terraceArea: 12,
      orientation: 'Este · Espejo de Agua',
      status: pickStatus(2),
      price: Math.round(84 * tower.pricePerSqm * floorMult),
      bounds: { x: 6.4, z: 0.3, w: 5.9, d: 10.6 },
      rooms: [
        { id: 'terrace', name: 'Terraza', area: 12, type: 'terrace', x: 6.4, z: 0.3, w: 5.9, d: 2.0 },
        { id: 'living', name: 'Living · Studio', area: 28, type: 'living', x: 6.4, z: 2.3, w: 5.9, d: 3.8 },
        { id: 'kitchen', name: 'Kitchenette', area: 10, type: 'kitchen', x: 6.4, z: 6.1, w: 2.5, d: 2.4 },
        { id: 'master', name: 'Master Suite', area: 24, type: 'bedroom', x: 8.9, z: 6.1, w: 3.4, d: 4.8 },
        { id: 'bath1', name: 'Baño Suite', area: 6, type: 'bath', x: 6.4, z: 8.5, w: 2.5, d: 2.4 },
      ],
    },
    {
      id: `${tower.id}-f${floorNum}-C`,
      code: `${prefix}03-C`,
      letter: 'C',
      name: 'Suite Corporativa Sur',
      beds: 1,
      baths: 1.5,
      parking: 1,
      totalArea: 88,
      coveredArea: 75,
      terraceArea: 13,
      orientation: 'Este · Jardines',
      status: pickStatus(3),
      price: Math.round(88 * tower.pricePerSqm * floorMult),
      bounds: { x: 6.4, z: 12.2, w: 5.9, d: 10.6 },
      rooms: [
        { id: 'bath1', name: 'Baño Suite', area: 6, type: 'bath', x: 6.4, z: 12.2, w: 2.5, d: 2.4 },
        { id: 'kitchen', name: 'Cocina Abierta', area: 11, type: 'kitchen', x: 6.4, z: 14.6, w: 2.5, d: 2.4 },
        { id: 'master', name: 'Master Suite', area: 24, type: 'bedroom', x: 8.9, z: 12.2, w: 3.4, d: 4.8 },
        { id: 'living', name: 'Sala · Comedor', area: 30, type: 'living', x: 6.4, z: 17.0, w: 5.9, d: 3.8 },
        { id: 'terrace', name: 'Terraza', area: 13, type: 'terrace', x: 6.4, z: 20.8, w: 5.9, d: 2.0 },
      ],
    },
    {
      id: `${tower.id}-f${floorNum}-D`,
      code: `${prefix}04-D`,
      letter: 'D',
      name: 'Residencia Familiar',
      beds: 3,
      baths: 2.5,
      parking: 2,
      totalArea: 138,
      coveredArea: 120,
      terraceArea: 18,
      orientation: 'Oeste · Panorámica',
      status: pickStatus(4),
      price: Math.round(138 * tower.pricePerSqm * floorMult),
      bounds: { x: 0.3, z: 12.2, w: 5.9, d: 10.6 },
      rooms: [
        { id: 'bath1', name: 'Baño Principal', area: 7, type: 'bath', x: 3.6, z: 12.2, w: 2.6, d: 2.3 },
        { id: 'kitchen', name: 'Cocina Chef', area: 14, type: 'kitchen', x: 3.6, z: 14.5, w: 2.6, d: 2.6 },
        { id: 'master', name: 'Dorm. Principal', area: 23, type: 'bedroom', x: 0.3, z: 12.2, w: 3.3, d: 4.9 },
        { id: 'living', name: 'Gran Salón', area: 36, type: 'living', x: 0.3, z: 17.1, w: 5.9, d: 3.6 },
        { id: 'terrace', name: 'Terraza Sur', area: 18, type: 'terrace', x: 0.3, z: 20.7, w: 5.9, d: 2.1 },
      ],
    },
  ];
}

function buildPenthouseUnits(tower, floorNum) {
  const floorMult = 1 + (floorNum - 1) * 0.018;
  const prefix = `PH-${floorNum}`;
  const isTopFloor = floorNum === tower.floors;

  if (isTopFloor) {
    // Full-floor Signature Penthouse
    return [
      {
        id: `${tower.id}-f${floorNum}-PH`,
        code: `${prefix}`,
        letter: 'PH',
        name: 'Signature Sky Penthouse 360°',
        beds: 3,
        baths: 4,
        parking: 3,
        totalArea: 268,
        coveredArea: 214,
        terraceArea: 54,
        orientation: 'Panorámica 360°',
        status: (tower.floors + floorNum) % 3 === 0 ? 'reserved' : 'available',
        price: Math.round(268 * tower.pricePerSqm * floorMult * 1.12),
        bounds: { x: 0.3, z: 0.3, w: 12.0, d: 22.5 },
        rooms: [
          { id: 'terraceN', name: 'Sky Deck Norte', area: 28, type: 'terrace', x: 0.3, z: 0.3, w: 12.0, d: 2.6 },
          { id: 'living', name: 'Gran Salón · Bar', area: 64, type: 'living', x: 0.3, z: 2.9, w: 12.0, d: 5.4 },
          { id: 'kitchen', name: 'Cocina Gourmet', area: 24, type: 'kitchen', x: 7.4, z: 8.3, w: 4.9, d: 4.2 },
          { id: 'bath1', name: 'Spa · Master Bath', area: 16, type: 'bath', x: 0.3, z: 8.3, w: 4.2, d: 3.4 },
          { id: 'master', name: 'Master Suite', area: 38, type: 'bedroom', x: 0.3, z: 11.7, w: 5.8, d: 5.4 },
          { id: 'bed2', name: 'Suite 2', area: 24, type: 'bedroom', x: 6.5, z: 12.5, w: 5.8, d: 4.6 },
          { id: 'bed3', name: 'Suite 3 · Estudio', area: 22, type: 'bedroom', x: 0.3, z: 17.1, w: 12.0, d: 3.1 },
          { id: 'terraceS', name: 'Terraza Sur', area: 26, type: 'terrace', x: 0.3, z: 20.2, w: 12.0, d: 2.6 },
        ],
      },
    ];
  }

  // Dual Sky Penthouses (Norte & Sur)
  return [
    {
      id: `${tower.id}-f${floorNum}-PHA`,
      code: `${prefix}A`,
      letter: 'A',
      name: 'Sky Penthouse Norte',
      beds: 3,
      baths: 3,
      parking: 2,
      totalArea: 192,
      coveredArea: 160,
      terraceArea: 32,
      orientation: 'Norte · Panorámica 180°',
      status: 'available',
      price: Math.round(192 * tower.pricePerSqm * floorMult * 1.06),
      bounds: { x: 0.3, z: 0.3, w: 12.0, d: 10.6 },
      rooms: [
        { id: 'terrace', name: 'Terraza Panorámica', area: 32, type: 'terrace', x: 0.3, z: 0.3, w: 12.0, d: 2.3 },
        { id: 'living', name: 'Gran Salón · Comedor', area: 54, type: 'living', x: 0.3, z: 2.6, w: 7.4, d: 4.4 },
        { id: 'kitchen', name: 'Cocina Isla', area: 20, type: 'kitchen', x: 7.7, z: 2.6, w: 4.6, d: 4.4 },
        { id: 'master', name: 'Master Suite', area: 34, type: 'bedroom', x: 0.3, z: 7.0, w: 5.2, d: 3.9 },
        { id: 'bath1', name: 'Baños', area: 14, type: 'bath', x: 5.5, z: 7.0, w: 2.4, d: 3.9 },
        { id: 'bed2', name: 'Suite Secundaria', area: 26, type: 'bedroom', x: 7.9, z: 7.0, w: 4.4, d: 3.9 },
      ],
    },
    {
      id: `${tower.id}-f${floorNum}-PHB`,
      code: `${prefix}B`,
      letter: 'B',
      name: 'Sky Penthouse Sur',
      beds: 3,
      baths: 3,
      parking: 2,
      totalArea: 196,
      coveredArea: 164,
      terraceArea: 32,
      orientation: 'Sur · Bulevar & Parque',
      status: (floorNum + tower.floors) % 2 === 0 ? 'available' : 'reserved',
      price: Math.round(196 * tower.pricePerSqm * floorMult * 1.06),
      bounds: { x: 0.3, z: 12.2, w: 12.0, d: 10.6 },
      rooms: [
        { id: 'master', name: 'Master Suite', area: 34, type: 'bedroom', x: 0.3, z: 12.2, w: 5.2, d: 3.9 },
        { id: 'bath1', name: 'Baños', area: 14, type: 'bath', x: 5.5, z: 12.2, w: 2.4, d: 3.9 },
        { id: 'bed2', name: 'Suite Secundaria', area: 26, type: 'bedroom', x: 7.9, z: 12.2, w: 4.4, d: 3.9 },
        { id: 'living', name: 'Gran Salón · Comedor', area: 56, type: 'living', x: 0.3, z: 16.1, w: 7.4, d: 4.4 },
        { id: 'kitchen', name: 'Cocina Isla', area: 20, type: 'kitchen', x: 7.7, z: 16.1, w: 4.6, d: 4.4 },
        { id: 'terrace', name: 'Terraza Panorámica', area: 32, type: 'terrace', x: 0.3, z: 20.5, w: 12.0, d: 2.3 },
      ],
    },
  ];
}

export function getTowerFloors(tower) {
  if (!tower) return [];
  const floorHeight = tower.height / tower.floors;
  const penthouseStart = tower.floors >= 10 ? tower.floors - 1 : tower.floors;

  const list = [];
  for (let f = 1; f <= tower.floors; f++) {
    const isPenthouse = f >= penthouseStart;
    const units = isPenthouse
      ? buildPenthouseUnits(tower, f)
      : buildStandardUnits(tower, f);
    const availableCount = units.filter((u) => u.status === 'available').length;
    const reservedCount = units.filter((u) => u.status === 'reserved').length;

    list.push({
      floor: f,
      label: isPenthouse ? (f === tower.floors ? `PH · Piso ${f}` : `Sky · Piso ${f}`) : `Piso ${f}`,
      shortLabel: isPenthouse && f === tower.floors ? 'PH' : `P${f}`,
      isPenthouse,
      elevation: Number(((f - 1) * floorHeight).toFixed(1)),
      yCenter: (f - 0.5) * floorHeight,
      floorHeight,
      units,
      availableCount,
      reservedCount,
      minPrice: Math.min(...units.map((u) => u.price)),
    });
  }
  return list;
}
