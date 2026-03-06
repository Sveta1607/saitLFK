// mockData.ts — содержит моковые (захардкоженные) данные для V1 без бэкенда

// Тип роли пользователя: пациент или специалист
export type UserRole = 'user' | 'specialist';

// Тип пользователя в приложении
export type User = {
  id: string;
  role: UserRole;
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
};

// Тип слота времени для записи
export type TimeSlot = {
  id: string;
  specialistId: string;
  date: string; // ISO-строка даты, например '2025-03-10'
  time: string; // строка времени, например '10:00'
  status: 'free' | 'busy';
};

// Тип записи к специалисту
export type Booking = {
  id: string;
  specialistId: string;
  userId?: string; // может быть пустым, если запись создана специалистом для пациента без аккаунта
  date: string;
  time: string;
  lastName: string;
  firstName: string;
  phone?: string;
  status: 'active' | 'cancelled';
};

// Тип новости для главной страницы
export type NewsItem = {
  id: string;
  title: string;
  excerpt: string;
  imageUrl: string;
  date: string;
  source?: 'manual' | 'rss';
};

// Массив моковых новостей для блока на главной
export const initialNews: NewsItem[] = [
  {
    id: 'n1',
    title: 'ЛФК для детей: с чего начать',
    excerpt: 'Первые шаги в лечебной физкультуре: мягкие упражнения и рекомендации специалиста.',
    imageUrl: 'https://images.pexels.com/photos/903171/pexels-photo-903171.jpeg?auto=compress&cs=tinysrgb&w=600',
    date: '2026-03-01',
    source: 'manual'
  },
  {
    id: 'n2',
    title: 'Польза регулярной зарядки',
    excerpt: 'Как 10–15 минут утренней зарядки влияют на здоровье спины и осанку ребёнка.',
    imageUrl: 'https://images.pexels.com/photos/4662348/pexels-photo-4662348.jpeg?auto=compress&cs=tinysrgb&w=600',
    date: '2026-02-20',
    source: 'rss'
  }
];

// Массив моковых слотов для одного специалиста
export const initialSlots: TimeSlot[] = [
  { id: 's1', specialistId: 'spec1', date: '2026-03-10', time: '10:00', status: 'free' },
  { id: 's2', specialistId: 'spec1', date: '2026-03-10', time: '11:00', status: 'busy' },
  { id: 's3', specialistId: 'spec1', date: '2026-03-10', time: '12:00', status: 'free' },
  { id: 's4', specialistId: 'spec1', date: '2026-03-11', time: '10:00', status: 'free' }
];

// Массив моковых записей для специалиста
export const initialBookings: Booking[] = [
  {
    id: 'b1',
    specialistId: 'spec1',
    userId: 'u1',
    date: '2026-03-10',
    time: '11:00',
    lastName: 'Иванов',
    firstName: 'Иван',
    phone: '+7 900 000 00 01',
    status: 'active'
  }
];

// Моковый текущий пользователь — по умолчанию не авторизован (null)
export const initialCurrentUser: User | null = null;

// Ключи localStorage для сохранения данных между перезагрузками страницы
const STORAGE_KEY_NEWS = 'lfk-news';
const STORAGE_KEY_SLOTS = 'lfk-slots';
const STORAGE_KEY_BOOKINGS = 'lfk-bookings';
const STORAGE_KEY_USER = 'lfk-current-user';

/** Загружает новости из localStorage или возвращает начальный массив */
export function loadNewsFromStorage(): NewsItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_NEWS);
    if (raw) {
      const parsed = JSON.parse(raw) as NewsItem[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return initialNews;
}

/** Загружает слоты из localStorage или возвращает начальный массив */
export function loadSlotsFromStorage(): TimeSlot[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SLOTS);
    if (raw) {
      const parsed = JSON.parse(raw) as TimeSlot[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return initialSlots;
}

/** Загружает записи из localStorage или возвращает начальный массив */
export function loadBookingsFromStorage(): Booking[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_BOOKINGS);
    if (raw) {
      const parsed = JSON.parse(raw) as Booking[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return initialBookings;
}

/** Сохраняет новости в localStorage */
export function saveNewsToStorage(news: NewsItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_NEWS, JSON.stringify(news));
  } catch {
    // ignore
  }
}

/** Сохраняет слоты в localStorage */
export function saveSlotsToStorage(slots: TimeSlot[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_SLOTS, JSON.stringify(slots));
  } catch {
    // ignore
  }
}

/** Сохраняет записи в localStorage */
export function saveBookingsToStorage(bookings: Booking[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(bookings));
  } catch {
    // ignore
  }
}

/** Загружает текущего пользователя из localStorage (чтобы не разлогинивать при обновлении страницы) */
export function loadCurrentUserFromStorage(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USER);
    if (raw) {
      const parsed = JSON.parse(raw) as User;
      if (parsed && typeof parsed.id === 'string' && typeof parsed.role === 'string' && typeof parsed.email === 'string') {
        return parsed;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

/** Сохраняет текущего пользователя в localStorage; при выходе передать null */
export function saveCurrentUserToStorage(user: User | null): void {
  try {
    if (user === null) {
      localStorage.removeItem(STORAGE_KEY_USER);
    } else {
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    }
  } catch {
    // ignore
  }
}

