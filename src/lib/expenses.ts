// Categorías de gastos con colores e iconos
export const EXPENSE_CATEGORIES = {
  alimentacion: {
    name: 'Alimentación',
    color: '#f97316', // orange
    keywords: ['comida', 'restaurante', 'café', 'coffee', 'pizza', 'burger', 'mercado', 'supermercado', 'despensa', 'almuerzo', 'cena', 'desayuno', 'uber eats', 'rappi', 'didi', 'starbucks', 'mcDonald', 'kfc', 'tacos', 'sushi', 'postre'],
  },
  transporte: {
    name: 'Transporte',
    color: '#3b82f6', // blue
    keywords: ['uber', 'taxi', 'gasolina', 'gas', 'metro', 'bus', 'transporte', 'estacionamiento', 'parquímetro', 'parking', 'avión', 'vuelo', 'aerolínea', 'tren', 'auto', 'carro', 'mantenimiento', 'llantas', 'aceite'],
  },
  entretenimiento: {
    name: 'Entretenimiento',
    color: '#a855f7', // purple
    keywords: ['cine', 'película', 'concierto', 'teatro', 'netflix', 'spotify', 'disney', 'hbo', 'prime video', 'youtube', 'videojuego', 'juego', 'streaming', 'musica', 'música', 'fiesta', 'bar', 'antro', 'club'],
  },
  compras: {
    name: 'Compras',
    color: '#ec4899', // pink
    keywords: ['ropa', 'zapatos', 'tienda', 'amazon', 'mercadolibre', 'shein', 'departamental', 'shopping', 'moda', 'accesorios', 'bolso', 'perfume', 'maquillaje', 'cosméticos', 'joyería'],
  },
  salud: {
    name: 'Salud',
    color: '#22c55e', // green
    keywords: ['medicinas', 'medicamento', 'farmacia', 'doctor', 'médico', 'hospital', 'clínica', 'seguro', 'consultorio', 'dentista', 'oftalmólogo', 'psicólogo', 'terapia', 'análisis', 'laboratorio', 'vitaminas'],
  },
  educacion: {
    name: 'Educación',
    color: '#06b6d4', // cyan
    keywords: ['curso', 'universidad', 'colegio', 'escuela', 'libro', 'libros', 'udemy', 'coursera', 'certificación', 'diplomado', 'taller', 'seminario', 'inscripción', 'colegiatura', 'uniforme'],
  },
  servicios: {
    name: 'Servicios',
    color: '#eab308', // yellow
    keywords: ['luz', 'agua', 'electricidad', 'internet', 'teléfono', 'celular', 'cable', 'netflix', 'spotify', 'gimnasio', 'gym', 'suscripción', 'renta', 'alquiler', 'mantenimiento', 'condominio'],
  },
  hogar: {
    name: 'Hogar',
    color: '#14b8a6', // teal
    keywords: ['mueble', 'electrodoméstico', 'refrigerador', 'lavadora', 'estufa', 'microondas', 'televisión', 'tv', 'camas', 'colchón', 'sábanas', 'cocina', 'baño', 'plomería', 'electricista', 'pintura', 'reparación', 'ferretería', ' ikea', 'home depot'],
  },
  personales: {
    name: 'Personales',
    color: '#f43f5e', // rose
    keywords: ['corte', 'peluquería', 'estética', 'spa', 'manicure', 'pedicure', 'masaje', 'cuidado personal', 'champú', 'jabón', 'crema', 'gimnasio', 'gym', 'suplementos'],
  },
  otros: {
    name: 'Otros',
    color: '#6b7280', // gray
    keywords: [],
  },
} as const;

export type CategoryKey = keyof typeof EXPENSE_CATEGORIES;

// Función para clasificar automáticamente un gasto basado en palabras clave
export function classifyExpense(description: string): CategoryKey {
  const lowerDescription = description.toLowerCase();

  for (const [key, category] of Object.entries(EXPENSE_CATEGORIES)) {
    if (key === 'otros') continue;

    for (const keyword of category.keywords) {
      if (lowerDescription.includes(keyword.toLowerCase())) {
        return key as CategoryKey;
      }
    }
  }

  return 'otros';
}

// Formatear moneda
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
  }).format(amount);
}

// Formatear fecha corta
export function formatDateShort(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'short',
  }).format(d);
}

// Formatear fecha completa
export function formatDateFull(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('es-MX', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d);
}

// Obtener nombre del mes
export function getMonthName(monthStr: string): string {
  const date = new Date(`${monthStr}-01`);
  return new Intl.DateTimeFormat('es-MX', {
    year: 'numeric',
    month: 'long',
  }).format(date);
}
