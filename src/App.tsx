// App.tsx — корневой компонент приложения: навигация, страницы и базовая логика
import React, { useEffect, useMemo, useState } from 'react';
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
// Импортируем типы и моковые данные
import {
  Booking,
  NewsItem,
  TimeSlot,
  User,
  UserRole,
  loadBookingsFromStorage,
  loadCurrentUserFromStorage,
  loadNewsFromStorage,
  loadSlotsFromStorage,
  saveBookingsToStorage,
  saveCurrentUserToStorage,
  saveNewsToStorage,
  saveSlotsToStorage
} from './mockData';

// Тип для простой формы логина/регистрации
type AuthMode = 'login' | 'register';

// Компонент шапки сайта с навигацией по ролям, ссылкой на профиль и авторизацией
const Header: React.FC<{
  currentUser: User | null;
  onLogout: () => void;
}> = ({ currentUser, onLogout }) => {
  // location нужен, чтобы подсвечивать активные ссылки при необходимости
  const location = useLocation();

  // Функция для проверки, активен ли сейчас маршрут
  const isActive = (path: string) => location.pathname === path;

  return (
    // Внешний контейнер шапки: фиксированный блок навигации
    <header className="border-b bg-white">
      {/* Внутренний контейнер: выравнивание контента по центру и распределение по сторонам */}
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        {/* Левая часть: логотип/название сайта */}
        <Link to="/" className="text-lg font-semibold text-sky-700">
          {/* Текстовое название приложения */}
          Сайт ЛФК
        </Link>

        {/* Правая часть: навигация и кнопки входа/выхода */}
        <nav className="flex items-center gap-4 text-sm">
          {/* Ссылка на главную страницу */}
          <Link
            to="/"
            className={isActive('/') ? 'text-sky-700 font-semibold' : 'text-slate-700 hover:text-sky-700'}
          >
            Главная
          </Link>

          {/* Если авторизован пациент — показываем ссылки на запись и свои записи */}
          {currentUser?.role === 'user' && (
            <>
              {/* Ссылка для пациента на страницу записи */}
              <Link
                to="/book"
                className={
                  isActive('/book') ? 'text-sky-700 font-semibold' : 'text-slate-700 hover:text-sky-700'
                }
              >
                Записаться
              </Link>
              {/* Ссылка для пациента на список своих записей */}
              <Link
                to="/my-bookings"
                className={
                  isActive('/my-bookings')
                    ? 'text-sky-700 font-semibold'
                    : 'text-slate-700 hover:text-sky-700'
                }
              >
                Мои записи
              </Link>
            </>
          )}

          {/* Если авторизован специалист — показываем ссылки на расписание и управление новостями */}
          {currentUser?.role === 'specialist' && (
            <>
              {/* Ссылка для специалиста на своё расписание */}
              <Link
                to="/specialist/schedule"
                className={
                  isActive('/specialist/schedule')
                    ? 'text-sky-700 font-semibold'
                    : 'text-slate-700 hover:text-sky-700'
                }
              >
                Расписание
              </Link>
              {/* Ссылка для специалиста на управление новостями */}
              <Link
                to="/specialist/news"
                className={
                  isActive('/specialist/news')
                    ? 'text-sky-700 font-semibold'
                    : 'text-slate-700 hover:text-sky-700'
                }
              >
                Новости
              </Link>
            </>
          )}

          {/* Ссылка на профиль для любого авторизованного пользователя */}
          {currentUser && (
            <Link
              to="/profile"
              className={
                isActive('/profile')
                  ? 'text-sky-700 font-semibold'
                  : 'text-slate-700 hover:text-sky-700'
              }
            >
              Профиль
            </Link>
          )}

          {/* Если пользователь не авторизован — показываем кнопку входа */}
          {!currentUser && (
            <Link
              to="/login"
              className="rounded-md bg-sky-600 px-3 py-1.5 text-white hover:bg-sky-700"
            >
              Войти
            </Link>
          )}

          {/* Если пользователь авторизован — показываем его роль и кнопку выхода */}
          {currentUser && (
            <>
              <span className="text-xs text-slate-500">
                {currentUser.role === 'user' ? 'Пациент' : 'Специалист'}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
              >
                Выйти
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

// Компонент карточки новости на главной странице
const NewsCard: React.FC<{ item: NewsItem }> = ({ item }) => {
  return (
    // Внешний контейнер новости: карточка с тенью
    <article className="flex flex-col overflow-hidden rounded-lg border bg-white shadow-sm">
      {/* Картинка новости */}
      <div className="h-40 w-full overflow-hidden">
        <img
          src={item.imageUrl}
          alt={item.title}
          className="h-full w-full object-cover"
        />
      </div>
      {/* Текстовое содержимое новости */}
      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
        <p className="text-xs text-slate-600">{item.excerpt}</p>
        <div className="mt-auto flex items-center justify-between pt-2 text-[11px] text-slate-400">
          <span>{new Date(item.date).toLocaleDateString('ru-RU')}</span>
          {item.source && (
            <span>{item.source === 'manual' ? 'Добавлено вручную' : 'Автоисточник'}</span>
          )}
        </div>
      </div>
    </article>
  );
};

// Главная страница с описанием услуги и блоком новостей
const HomePage: React.FC<{ currentUser: User | null; news: NewsItem[] }> = ({
  currentUser,
  news
}) => {
  const navigate = useNavigate();

  // Обработчик нажатия на кнопку «Записаться на приём»
  const handlePrimaryCta = () => {
    // Если пользователь — пациент, ведём сразу на страницу записи
    if (currentUser?.role === 'user') {
      navigate('/book');
    } else {
      // Иначе отправляем на страницу входа
      navigate('/login');
    }
  };

  return (
    // Основной контейнер главной страницы
    <main className="mx-auto max-w-5xl px-4 py-6">
      {/* Hero-блок с кратким описанием и основной кнопкой */}
      <section className="mb-8 flex flex-col gap-4 rounded-xl bg-sky-50 p-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <h1 className="mb-2 text-2xl font-bold text-sky-900">
            ЛФК для детей и взрослых
          </h1>
          <p className="text-sm text-slate-700">
            Онлайн-запись на приём к специалисту по лечебной физкультуре. Удобный выбор
            времени и напоминания о приёме.
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Сервис предназначен для лиц старше 18 лет.
          </p>
          {/* Блок основных кнопок (Записаться / Войти) показываем только гостю.
              После авторизации они скрываются, чтобы не дублировать навигацию. */}
          {!currentUser && (
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={handlePrimaryCta}
                className="rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
              >
                Записаться на приём
              </button>
              <Link
                to="/login"
                className="rounded-md border border-sky-200 px-4 py-2 text-sm text-sky-700 hover:bg-sky-50"
              >
                Войти
              </Link>
            </div>
          )}
        </div>
        <div className="mt-4 flex-1 md:mt-0 md:text-right">
          <p className="text-xs uppercase tracking-wide text-slate-500">
            Индивидуальные занятия ЛФК
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Коррекция осанки, укрепление мышечного корсета и профилактика травм.
          </p>
        </div>
      </section>

      {/* Блок новостей с карточками */}
      <section className="mb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Новости и статьи</h2>
          <span className="text-xs text-slate-500">
            ЛФК, здоровье детей и полезные материалы
          </span>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {news.map((item) => (
            <NewsCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Небольшой блок «О специалисте» */}
      <section className="rounded-xl border bg-white p-4 text-sm text-slate-700">
        <h3 className="mb-2 text-base font-semibold text-slate-900">О специалисте</h3>
        <p>
          Специалист по лечебной физкультуре с опытом работы более 10 лет. Индивидуальный
          подбор упражнений с учётом возраста, состояния здоровья и рекомендаций врача.
        </p>
      </section>
    </main>
  );
};

// Страница логина/регистрации с выбором роли
const AuthPage: React.FC<{
  mode: AuthMode;
  onAuth: (user: User) => void;
}> = ({ mode, onAuth }) => {
  const navigate = useNavigate();
  // Локальное состояние для выбора роли (пациент / специалист)
  const [role, setRole] = useState<UserRole>('user');
  // Примитивные поля формы (в этой версии все обязательны)
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  // Локальное состояние для текстовой ошибки валидации
  const [error, setError] = useState<string | null>(null);

  // Вспомогательный флаг: форма заполнена корректно или нет
  const isUserRole = role === 'user';
  const isFormInvalid =
    !email.trim() ||
    !firstName.trim() ||
    !lastName.trim() ||
    (isUserRole && !phone.trim());

  // Обработчик отправки формы авторизации/регистрации
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Проверяем, что все обязательные поля заполнены
    if (isFormInvalid) {
      setError('Пожалуйста, заполните все обязательные поля.');
      return;
    }

    // При успешной валидации очищаем текст ошибки
    setError(null);

    // Формируем примитивный «пользователь» без реальной проверки и паролей
    const mockUser: User = {
      id: role === 'user' ? 'u1' : 'spec1',
      role,
      email: email.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phone: isUserRole ? phone.trim() : undefined
    };

    // Вызываем колбэк, чтобы сохранить текущего пользователя в App
    onAuth(mockUser);

    // После успешной авторизации перенаправляем по роли
    if (role === 'user') {
      navigate('/book');
    } else {
      navigate('/specialist/schedule');
    }
  };

  return (
    // Центрируем карточку авторизации по центру экрана
    <main className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-6">
      {/* Карточка с формой входа/регистрации */}
      <div className="w-full max-w-md rounded-xl border bg-white p-6 shadow-sm">
        <h1 className="mb-4 text-xl font-semibold text-slate-900">
          {mode === 'login' ? 'Вход в систему' : 'Регистрация'}
        </h1>

        {/* Переключатель роли: пациент / специалист */}
        <div className="mb-4 flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => setRole('user')}
            className={
              role === 'user'
                ? 'flex-1 rounded-md bg-sky-600 px-3 py-2 font-medium text-white'
                : 'flex-1 rounded-md border border-slate-200 px-3 py-2 text-slate-700'
            }
          >
            Пациент
          </button>
          <button
            type="button"
            onClick={() => setRole('specialist')}
            className={
              role === 'specialist'
                ? 'flex-1 rounded-md bg-sky-600 px-3 py-2 font-medium text-white'
                : 'flex-1 rounded-md border border-slate-200 px-3 py-2 text-slate-700'
            }
          >
            Специалист
          </button>
        </div>

        {/* Форма авторизации/регистрации (упрощённая, без реальных паролей) */}
        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div>
            <label className="mb-1 block text-xs text-slate-600">
              E-mail <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Для пациента и специалиста позволяем ввести ФИО и телефон (опционально) */}
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="mb-1 block text-xs text-slate-600">
                Имя <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div className="flex-1">
              <label className="mb-1 block text-xs text-slate-600">
                Фамилия <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>

          {role === 'user' && (
            <div>
              <label className="mb-1 block text-xs text-slate-600">
                Телефон <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          )}

          {/* Блок отображения ошибки валидации, если поля не заполнены */}
          {error && (
            <p className="text-xs text-red-600">
              {error}
            </p>
          )}

          {/* Простая кнопка отправки формы */}
          <button
            type="submit"
            disabled={isFormInvalid}
            className="mt-2 w-full rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-sky-300"
          >
            {mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </button>

          {/* Подпись о том, что это учебный прототип без реальной безопасности */}
          <p className="mt-2 text-[11px] text-slate-400">
            В этой версии логика авторизации упрощена и использует только моковые данные.
          </p>
        </form>
      </div>
    </main>
  );
};

// Страница профиля: просмотр и изменение части данных пользователя
const ProfilePage: React.FC<{
  currentUser: User | null;
  onUpdateUser: (user: User) => void;
}> = ({ currentUser, onUpdateUser }) => {
  // Если пользователь не авторизован — показываем простое сообщение
  if (!currentUser) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-6">
        <div className="rounded-xl border bg-white p-6 text-sm">
          <h1 className="mb-2 text-lg font-semibold text-slate-900">
            Профиль недоступен
          </h1>
          <p className="text-slate-700">
            Войдите в систему как пациент или специалист, чтобы просматривать профиль.
          </p>
        </div>
      </main>
    );
  }

  // Локальное состояние для редактируемого поля e-mail
  const [email, setEmail] = useState(currentUser.email);
  // Локальное состояние для текстовой ошибки (если e-mail не заполнен)
  const [error, setError] = useState<string | null>(null);

  // Обработчик сохранения изменений профиля
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('E-mail обязателен для заполнения.');
      return;
    }
    setError(null);
    // Обновляем только e-mail; имя, фамилия и телефон остаются неизменными
    onUpdateUser({
      ...currentUser,
      email: email.trim()
    });
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      {/* Карточка с данными профиля и формой изменения части полей */}
      <div className="rounded-xl border bg-white p-6 text-sm">
        <h1 className="mb-4 text-lg font-semibold text-slate-900">Профиль</h1>
        <p className="mb-4 text-xs text-slate-500">
          Имя, фамилия и телефон в этой версии не изменяются. Можно обновить только
          e-mail.
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid gap-3 md:grid-cols-2">
            {/* Блок с неизменяемой информацией о пользователе */}
            <div>
              <label className="mb-1 block text-xs text-slate-600">Имя</label>
              <div className="rounded-md border bg-slate-50 px-3 py-2 text-sm text-slate-800">
                {currentUser.firstName ?? '—'}
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-600">Фамилия</label>
              <div className="rounded-md border bg-slate-50 px-3 py-2 text-sm text-slate-800">
                {currentUser.lastName ?? '—'}
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-600">Телефон</label>
              <div className="rounded-md border bg-slate-50 px-3 py-2 text-sm text-slate-800">
                {currentUser.phone ?? '—'}
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-600">Роль</label>
              <div className="rounded-md border bg-slate-50 px-3 py-2 text-sm text-slate-800">
                {currentUser.role === 'user' ? 'Пациент' : 'Специалист'}
              </div>
            </div>
          </div>

          {/* Поле для редактируемого e-mail пользователя */}
          <div>
            <label className="mb-1 block text-xs text-slate-600">
              E-mail <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Если есть ошибка — показываем её под полем */}
          {error && (
            <p className="text-xs text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!email.trim()}
            className="mt-1 w-full rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-sky-300"
          >
            Сохранить изменения
          </button>
        </form>
      </div>
    </main>
  );
};

// Страница записи на приём для пациента
const BookingPage: React.FC<{
  currentUser: User | null;
  slots: TimeSlot[];
  bookings: Booking[];
  onCreateBooking: (payload: {
    date: string;
    time: string;
    lastName: string;
    firstName: string;
    phone?: string;
  }) => void;
}> = ({ currentUser, slots, onCreateBooking }) => {
  const navigate = useNavigate();

  // Даты, на которые у специалиста spec1 есть слоты (для выбора при записи)
  const availableDates = useMemo(() => {
    const dates = new Set(
      slots.filter((s) => s.specialistId === 'spec1').map((s) => s.date)
    );
    return Array.from(dates).sort();
  }, [slots]);

  const firstDate = availableDates[0] ?? '';

  // Выбранная дата — по умолчанию первая доступная
  const [selectedDate, setSelectedDate] = useState(firstDate);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [firstName, setFirstName] = useState(currentUser?.firstName ?? '');
  const [lastName, setLastName] = useState(currentUser?.lastName ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [over18, setOver18] = useState(false);

  // Если список дат обновился и выбранной даты в нём нет — выбираем первую доступную
  useEffect(() => {
    if (availableDates.length > 0 && !availableDates.includes(selectedDate)) {
      setSelectedDate(availableDates[0]);
      setSelectedTime(null);
    }
  }, [availableDates]);

  // Если пользователь не авторизован как пациент — показываем подсказку
  if (!currentUser || currentUser.role !== 'user') {
    return (
      <main className="mx-auto max-w-3xl px-4 py-6">
        <div className="rounded-xl border bg-white p-6 text-sm">
          <h1 className="mb-2 text-lg font-semibold text-slate-900">
            Запись доступна только авторизованным пациентам
          </h1>
          <p className="text-slate-700">
            Пожалуйста, войдите в систему как пациент, чтобы выбрать время приёма.
          </p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="mt-4 rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
          >
            Войти
          </button>
        </div>
      </main>
    );
  }

  // Фильтруем слоты только для выбранной даты и специалиста spec1
  const dateSlots = useMemo(
    () =>
      slots.filter(
        (s) => s.date === selectedDate && s.specialistId === 'spec1'
      ),
    [slots, selectedDate]
  );

  // Обработчик отправки формы записи
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTime) return;
    if (!over18) return;

    onCreateBooking({
      date: selectedDate,
      time: selectedTime,
      lastName: lastName || 'Пациент',
      firstName: firstName || 'Без имени',
      phone
    });

    // После создания записи отправляем на страницу подтверждения
    navigate('/book/success');
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      {/* Карточка выбора даты и времени */}
      <section className="mb-4 rounded-xl border bg-white p-4">
        <h1 className="mb-3 text-lg font-semibold text-slate-900">
          Запись на приём
        </h1>

        {/* Выбор даты из тех, на которые специалист принимает */}
        <div className="mb-3 text-sm">
          <label className="mb-1 block text-xs text-slate-600">Дата</label>
          <select
            className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
            value={availableDates.includes(selectedDate) ? selectedDate : firstDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setSelectedTime(null);
            }}
          >
            {availableDates.length === 0 ? (
              <option value="">Нет доступных дат для записи</option>
            ) : (
              availableDates.map((d) => (
                <option key={d} value={d}>
                  {new Date(d + 'T12:00:00').toLocaleDateString('ru-RU', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </option>
              ))
            )}
          </select>
        </div>

        {/* Сетка слотов: видим только статусы свободно/занято, без ФИО других пациентов */}
        <div className="mb-1 text-xs text-slate-600">Время</div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          {dateSlots.map((slot) => {
            const isBusy = slot.status === 'busy';
            const isSelected = selectedTime === slot.time;
            return (
              <button
                key={slot.id}
                type="button"
                disabled={isBusy}
                onClick={() => setSelectedTime(slot.time)}
                className={[
                  'rounded-md border px-2 py-1',
                  isBusy
                    ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
                    : isSelected
                    ? 'border-sky-600 bg-sky-50 text-sky-700'
                    : 'border-slate-200 text-slate-700 hover:border-sky-500'
                ].join(' ')}
              >
                <div>{slot.time}</div>
                <div className="text-[10px]">
                  {isBusy ? 'Занято' : 'Свободно'}
                </div>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[11px] text-slate-400">
          Другие пациенты не видят ваши данные — только статус «Свободно» или
          «Занято».
        </p>
      </section>

      {/* Форма ввода данных пациента и подтверждения */}
      <section className="rounded-xl border bg-white p-4 text-sm">
        <h2 className="mb-2 text-base font-semibold text-slate-900">
          Данные пациента
        </h2>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="mb-1 block text-xs text-slate-600">Имя</label>
              <input
                type="text"
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div className="flex-1">
              <label className="mb-1 block text-xs text-slate-600">Фамилия</label>
              <input
                type="text"
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-600">Телефон</label>
            <input
              type="tel"
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          {/* Чекбокс подтверждения возраста 18+ */}
          <label className="flex items-center gap-2 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={over18}
              onChange={(e) => setOver18(e.target.checked)}
            />
            <span>Мне уже исполнилось 18 лет</span>
          </label>

          <button
            type="submit"
            disabled={!selectedTime || !over18}
            className="mt-1 w-full rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-sky-300"
          >
            Подтвердить запись
          </button>
        </form>
      </section>
    </main>
  );
};

// Страница подтверждения записи
const BookingSuccessPage: React.FC = () => {
  return (
    <main className="mx-auto max-w-md px-4 py-8">
      {/* Карточка с сообщением об успешной записи */}
      <div className="rounded-xl border bg-white p-6 text-sm shadow-sm">
        <h1 className="mb-2 text-lg font-semibold text-slate-900">
          Вы успешно записаны
        </h1>
        <p className="text-slate-700">
          Сохраните ссылку для отмены записи, если планы изменятся. Специалист
          получит уведомление о вашей записи.
        </p>
        <div className="mt-4 rounded-md bg-slate-50 p-3 text-xs text-slate-600">
          <p className="mb-1 font-semibold text-slate-800">
            Ссылка для отмены (пример):
          </p>
          <code className="block break-all text-[11px] text-slate-700">
            https://example.com/cancel?token=demo-token
          </code>
        </div>
        <Link
          to="/"
          className="mt-4 inline-flex rounded-md bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-700"
        >
          На главную
        </Link>
      </div>
    </main>
  );
};

// Страница отмены записи по ссылке
const CancelBookingPage: React.FC = () => {
  return (
    <main className="mx-auto max-w-md px-4 py-8">
      {/* Карточка с подтверждением отмены (в этой версии без реального поиска записи) */}
      <div className="rounded-xl border bg-white p-6 text-sm shadow-sm">
        <h1 className="mb-2 text-lg font-semibold text-slate-900">
          Отмена записи
        </h1>
        <p className="text-slate-700">
          В этой демо-версии отмена записи не изменяет реальные данные, но показывает
          структуру страницы.
        </p>
        <p className="mt-2 text-xs text-slate-500">
          В рабочей версии по токену из ссылки будет находиться запись, её статус станет
          «отменён», а специалисту отправится уведомление.
        </p>
        <Link
          to="/"
          className="mt-4 inline-flex rounded-md bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-700"
        >
          На главную
        </Link>
      </div>
    </main>
  );
};

// Страница «Мои записи» для пациента (упрощённая)
const MyBookingsPage: React.FC<{ currentUser: User | null; bookings: Booking[] }> = ({
  currentUser,
  bookings
}) => {
  // Локальный loading-state для имитации загрузки списка с сервера
  const [isLoading, setIsLoading] = useState(true);
  // Локальный error-state для имитации ошибки при загрузке
  const [error, setError] = useState<string | null>(null);

  // Эффект с setTimeout: сначала показываем «загрузка», затем либо список, либо ошибку
  useEffect(() => {
    // Каждый раз при смене пользователя перезапускаем «загрузку»
    setIsLoading(true);
    setError(null);
    const timer = setTimeout(() => {
      // Для наглядности иногда показываем ошибку (пример — 25% запросов «падают»)
      const shouldFail = Math.random() < 0.25;
      if (shouldFail) {
        setError('Не удалось загрузить список записей. Попробуйте обновить страницу.');
      } else {
        setError(null);
      }
      setIsLoading(false);
    }, 1000);

    // Очищаем таймер при размонтировании или смене пользователя
    return () => clearTimeout(timer);
  }, [currentUser]);

  // Фильтруем только активные записи текущего пациента
  const userBookings = useMemo(
    () =>
      bookings.filter(
        (b) => b.status === 'active' && b.userId === currentUser?.id
      ),
    [bookings, currentUser]
  );

  if (!currentUser || currentUser.role !== 'user') {
    return (
      <main className="mx-auto max-w-3xl px-4 py-6">
        <div className="rounded-xl border bg-white p-6 text-sm">
          <h1 className="mb-2 text-lg font-semibold text-slate-900">
            Раздел доступен только пациентам
          </h1>
          <p className="text-slate-700">
            Войдите как пациент, чтобы просмотреть ваши записи.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      {/* Карточка со списком записей пациента */}
      <div className="rounded-xl border bg-white p-6 text-sm">
        <h1 className="mb-4 text-lg font-semibold text-slate-900">Мои записи</h1>
        {/* Если идёт «загрузка» — показываем заглушку с индикатором */}
        {isLoading && (
          <div className="rounded-md border border-sky-100 bg-sky-50 px-3 py-2 text-xs text-sky-700">
            Загрузка списка записей...
          </div>
        )}

        {/* Если произошла «ошибка» — показываем сообщение об ошибке */}
        {!isLoading && error && (
          <div className="mt-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        {/* Если нет загрузки и ошибки — показываем реальный список записей */}
        {!isLoading && !error && (
          <>
            {userBookings.length === 0 && (
              <p className="text-slate-600">У вас пока нет активных записей.</p>
            )}
            <ul className="space-y-2">
              {userBookings.map((b) => (
                <li
                  key={b.id}
                  className="flex items-center justify-between rounded-md border px-3 py-2"
                >
                  <span className="text-xs text-slate-700">
                    {new Date(b.date).toLocaleDateString('ru-RU')}, {b.time}
                  </span>
                  <span className="text-[11px] text-slate-500">Статус: активна</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  );
};

// Страница расписания специалиста с таблицей записей и кнопкой «Записать пациента»
const SpecialistSchedulePage: React.FC<{
  currentUser: User | null;
  slots: TimeSlot[];
  bookings: Booking[];
  onCreateBySpecialist: (payload: {
    date: string;
    time: string;
    lastName: string;
    firstName: string;
    phone?: string;
  }) => void;
  onCreateSlot: (payload: { date: string; time: string }) => void;
  onCreateSlotsBatch: (payload: { date: string; times: string[] }) => void;
  onDeleteSlot: (slotId: string) => void;
}> = ({
  currentUser,
  slots,
  bookings,
  onCreateBySpecialist,
  onCreateSlot,
  onCreateSlotsBatch,
  onDeleteSlot
}) => {
  // Минимальная дата для выбора — сегодня (формат YYYY-MM-DD для input type="date")
  const today = useMemo(() => {
    const d = new Date();
    return d.toISOString().slice(0, 10);
  }, []);

  // Список дат, по которым у специалиста уже есть слоты (для выбора в «Записать пациента»)
  const availableDatesForSpecialist = useMemo(() => {
    if (!currentUser) return [];
    const dates = new Set(
      slots
        .filter((s) => s.specialistId === currentUser.id)
        .map((s) => s.date)
    );
    return Array.from(dates).sort();
  }, [slots, currentUser]);

  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  // Время одного нового слота
  const [newSlotTime, setNewSlotTime] = useState('');
  // Диапазон для добавления нескольких слотов (часы приёма)
  const [batchStartTime, setBatchStartTime] = useState('');
  const [batchEndTime, setBatchEndTime] = useState('');
  const [batchStepMin, setBatchStepMin] = useState(30);

  // Поддерживаем выбранную дату в списке доступных (для блока «Записать пациента»)
  useEffect(() => {
    if (
      availableDatesForSpecialist.length > 0 &&
      !availableDatesForSpecialist.includes(selectedDate)
    ) {
      setSelectedDate(availableDatesForSpecialist[0]);
      setSelectedTime(null);
    }
  }, [availableDatesForSpecialist]);

  if (!currentUser || currentUser.role !== 'specialist') {
    return (
      <main className="mx-auto max-w-4xl px-4 py-6">
        <div className="rounded-xl border bg-white p-6 text-sm">
          <h1 className="mb-2 text-lg font-semibold text-slate-900">
            Раздел доступен только специалистам
          </h1>
          <p className="text-slate-700">
            Войдите как специалист, чтобы просмотреть своё расписание.
          </p>
        </div>
      </main>
    );
  }

  // Фильтр записей только текущего специалиста
  const specialistBookings = useMemo(
    () =>
      bookings.filter(
        (b) => b.specialistId === currentUser.id && b.status === 'active'
      ),
    [bookings, currentUser]
  );

  // Свободные слоты для формы ручной записи
  const dateSlots = useMemo(
    () =>
      slots.filter(
        (s) =>
          s.specialistId === currentUser.id &&
          s.date === selectedDate &&
          s.status === 'free'
      ),
    [slots, currentUser, selectedDate]
  );

  // Обработчик создания записи специалистом
  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTime) return;
    onCreateBySpecialist({
      date: selectedDate,
      time: selectedTime,
      lastName: lastName || 'Пациент',
      firstName: firstName || 'Без имени',
      phone
    });
    setFirstName('');
    setLastName('');
    setPhone('');
    setSelectedTime(null);
  };

  // Обработчик добавления одного свободного слота
  const handleCreateSlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlotTime) return;
    onCreateSlot({ date: selectedDate, time: newSlotTime });
    setNewSlotTime('');
  };

  // Генерация списка времени с шагом (например 09:00, 09:30, 10:00) для пакетного добавления слотов
  const handleCreateSlotsBatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchStartTime || !batchEndTime) return;
    const toMinutes = (t: string) => {
      const [h, m] = t.split(':').map(Number);
      return h * 60 + (m || 0);
    };
    const fromMinutes = (min: number) => {
      const h = Math.floor(min / 60);
      const m = min % 60;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    };
    const start = toMinutes(batchStartTime);
    const end = toMinutes(batchEndTime);
    if (start >= end) return;
    const step = Math.max(1, batchStepMin);
    const times: string[] = [];
    for (let m = start; m < end; m += step) {
      times.push(fromMinutes(m));
    }
    if (times.length > 0) {
      onCreateSlotsBatch({ date: selectedDate, times });
      setBatchStartTime('');
      setBatchEndTime('');
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      {/* Верхний блок с таблицей записей */}
      <section className="mb-4 rounded-xl border bg-white p-4 text-sm">
        <h1 className="mb-3 text-lg font-semibold text-slate-900">
          Расписание записей
        </h1>
        {specialistBookings.length === 0 ? (
          <p className="text-slate-600">
            На выбранный период у вас пока нет записей.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-xs">
              <thead>
                <tr className="border-b bg-slate-50 text-[11px] uppercase text-slate-500">
                  <th className="px-3 py-2">Дата</th>
                  <th className="px-3 py-2">Время</th>
                  <th className="px-3 py-2">Фамилия</th>
                  <th className="px-3 py-2">Имя</th>
                  <th className="px-3 py-2">Телефон</th>
                </tr>
              </thead>
              <tbody>
                {specialistBookings.map((b) => (
                  <tr key={b.id} className="border-b last:border-0">
                    <td className="px-3 py-2">
                      {new Date(b.date).toLocaleDateString('ru-RU')}
                    </td>
                    <td className="px-3 py-2">{b.time}</td>
                    <td className="px-3 py-2">{b.lastName}</td>
                    <td className="px-3 py-2">{b.firstName}</td>
                    <td className="px-3 py-2">{b.phone ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Блок настройки собственного расписания: добавление дат и часов приёма */}
      <section className="mb-4 rounded-xl border bg-white p-4 text-sm">
        <h2 className="mb-3 text-base font-semibold text-slate-900">
          Настройка расписания приёма
        </h2>
        <p className="mb-3 text-xs text-slate-600">
          Выберите дату и добавьте один слот или несколько слотов подряд (диапазон времени).
        </p>

        {/* Выбор даты для добавления слотов — любая дата начиная с сегодня */}
        <div className="mb-3">
          <label className="mb-1 block text-xs text-slate-600">Дата для записи</label>
          <input
            type="date"
            className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
            value={selectedDate}
            min={today}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setSelectedTime(null);
            }}
          />
        </div>

        {/* Добавление одного слота (один час) */}
        <form onSubmit={handleCreateSlot} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs text-slate-600">
              Добавить один час приёма
            </label>
            <div className="flex gap-2">
              <input
                type="time"
                className="flex-1 rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
                value={newSlotTime}
                onChange={(e) => setNewSlotTime(e.target.value)}
              />
              <button
                type="submit"
                disabled={!newSlotTime}
                className="rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-sky-300"
              >
                Добавить слот
              </button>
            </div>
          </div>
        </form>

        {/* Добавление нескольких слотов подряд (диапазон часов) */}
        <form onSubmit={handleCreateSlotsBatch} className="mt-4 space-y-3 rounded-md border border-slate-100 bg-slate-50/50 p-3">
          <h3 className="text-xs font-semibold uppercase text-slate-500">
            Добавить несколько часов подряд
          </h3>
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-[100px]">
              <label className="mb-1 block text-xs text-slate-600">С</label>
              <input
                type="time"
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
                value={batchStartTime}
                onChange={(e) => setBatchStartTime(e.target.value)}
              />
            </div>
            <div className="min-w-[100px]">
              <label className="mb-1 block text-xs text-slate-600">До</label>
              <input
                type="time"
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
                value={batchEndTime}
                onChange={(e) => setBatchEndTime(e.target.value)}
              />
            </div>
            <div className="min-w-[80px]">
              <label className="mb-1 block text-xs text-slate-600">Шаг (мин)</label>
              <select
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
                value={batchStepMin}
                onChange={(e) => setBatchStepMin(Number(e.target.value))}
              >
                <option value={15}>15</option>
                <option value={30}>30</option>
                <option value={60}>60</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={!batchStartTime || !batchEndTime}
              className="rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-sky-300"
            >
              Добавить слоты
            </button>
          </div>
        </form>

        {/* Список уже существующих свободных слотов на выбранную дату */}
        <div className="mt-4">
          <h3 className="mb-2 text-xs font-semibold uppercase text-slate-500">
            Свободные слоты на выбранную дату
          </h3>
          {dateSlots.length === 0 ? (
            <p className="text-xs text-slate-600">
              На выбранную дату свободные слоты не заданы. Добавьте время, когда вы готовы
              принимать.
            </p>
          ) : (
            <ul className="space-y-1 text-xs">
              {dateSlots.map((slot) => (
                <li
                  key={slot.id}
                  className="flex items-center justify-between rounded-md border px-3 py-1.5"
                >
                  <span className="text-slate-800">{slot.time}</span>
                  <button
                    type="button"
                    onClick={() => onDeleteSlot(slot.id)}
                    className="rounded-md border border-slate-200 px-2 py-1 text-[11px] text-slate-700 hover:bg-slate-50"
                  >
                    Не принимаю в это время
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Блок: форма «Записать пациента» — даты берутся из уже добавленных слотов */}
      <section className="rounded-xl border bg-white p-4 text-sm">
        <h2 className="mb-3 text-base font-semibold text-slate-900">
          Записать пациента
        </h2>
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="mb-1 block text-xs text-slate-600">Дата</label>
              <select
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
                value={
                  availableDatesForSpecialist.includes(selectedDate)
                    ? selectedDate
                    : availableDatesForSpecialist[0] ?? ''
                }
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedTime(null);
                }}
              >
                {availableDatesForSpecialist.length === 0 ? (
                  <option value="">Сначала добавьте даты и часы в расписании выше</option>
                ) : (
                  availableDatesForSpecialist.map((d) => (
                    <option key={d} value={d}>
                      {new Date(d + 'T12:00:00').toLocaleDateString('ru-RU', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </option>
                  ))
                )}
              </select>
            </div>
            <div className="flex-1">
              <label className="mb-1 block text-xs text-slate-600">Свободные слоты</label>
              <select
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
                value={selectedTime ?? ''}
                onChange={(e) => setSelectedTime(e.target.value || null)}
              >
                <option value="">Не выбрано</option>
                {dateSlots.map((slot) => (
                  <option key={slot.id} value={slot.time}>
                    {slot.time}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <div className="flex-1">
              <label className="mb-1 block text-xs text-slate-600">Имя</label>
              <input
                type="text"
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div className="flex-1">
              <label className="mb-1 block text-xs text-slate-600">Фамилия</label>
              <input
                type="text"
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-600">Телефон</label>
            <input
              type="tel"
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={!selectedTime || availableDatesForSpecialist.length === 0}
            className="w-full rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-sky-300"
          >
            Создать запись
          </button>
          <p className="mt-1 text-[11px] text-slate-400">
            Пациент не видит ФИО других пациентов — только статус свободного или занятого
            слота.
          </p>
        </form>
      </section>
    </main>
  );
};

// Страница управления новостями для специалиста
const SpecialistNewsPage: React.FC<{
  currentUser: User | null;
  news: NewsItem[];
  onAddNews: (payload: { title: string; excerpt: string; imageUrl: string }) => void;
  onUpdateNews: (payload: {
    id: string;
    title: string;
    excerpt: string;
    imageUrl: string;
  }) => void;
}> = ({ currentUser, news, onAddNews, onUpdateNews }) => {
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  // Идентификатор новости, которую сейчас редактируют (если null — создаём новую)
  const [editingId, setEditingId] = useState<string | null>(null);

  if (!currentUser || currentUser.role !== 'specialist') {
    return (
      <main className="mx-auto max-w-4xl px-4 py-6">
        <div className="rounded-xl border bg-white p-6 text-sm">
          <h1 className="mb-2 text-lg font-semibold text-slate-900">
            Раздел доступен только специалистам
          </h1>
          <p className="text-slate-700">
            Войдите как специалист, чтобы управлять новостями.
          </p>
        </div>
      </main>
    );
  }

  // Обработчик добавления новости
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !imageUrl) return;
    // Если есть editingId — обновляем существующую новость
    if (editingId) {
      onUpdateNews({ id: editingId, title, excerpt, imageUrl });
    } else {
      // Иначе добавляем новую новость
      onAddNews({ title, excerpt, imageUrl });
    }
    // После отправки очищаем форму и выходим из режима редактирования
    setTitle('');
    setExcerpt('');
    setImageUrl('');
    setEditingId(null);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      {/* Верхний блок: форма добавления новости */}
      <section className="mb-4 rounded-xl border bg-white p-4 text-sm">
        <h1 className="mb-3 text-lg font-semibold text-slate-900">
          Управление новостями
        </h1>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs text-slate-600">Заголовок</label>
            <input
              type="text"
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-600">
              Краткий текст (описание)
            </label>
            <textarea
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
              rows={3}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-600">
              URL картинки (для прототипа)
            </label>
            <input
              type="text"
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-sky-500"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={!title || !imageUrl}
            className="w-full rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-sky-300"
          >
            {editingId ? 'Сохранить изменения' : 'Добавить новость'}
          </button>
          <p className="mt-1 text-[11px] text-slate-400">
            В будущем здесь можно будет настроить автоматическую загрузку новостей (RSS,
            API) по темам ЛФК и здоровья детей.
          </p>
        </form>
      </section>

      {/* Нижний блок: список существующих новостей */}
      <section className="rounded-xl border bg-white p-4 text-sm">
        <h2 className="mb-3 text-base font-semibold text-slate-900">Текущие новости</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {news.map((item) => (
            <div key={item.id} className="flex flex-col gap-2">
              {/* Карточка новости в виде превью */}
              <NewsCard item={item} />
              {/* Кнопка «Редактировать» для перехода в режим изменения новости */}
              <button
                type="button"
                onClick={() => {
                  setEditingId(item.id);
                  setTitle(item.title);
                  setExcerpt(item.excerpt);
                  setImageUrl(item.imageUrl);
                }}
                className="rounded-md border border-slate-200 px-3 py-1 text-xs text-slate-700 hover:bg-slate-50"
              >
                Редактировать
              </button>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};

// Корневой компонент App — хранит состояние и настраивает маршрутизацию
const App: React.FC = () => {
  // Состояние текущего пользователя — загружаем из localStorage, чтобы не разлогинивать при обновлении страницы
  const [currentUser, setCurrentUser] = useState<User | null>(loadCurrentUserFromStorage);
  // Состояние для слотов и записей — загружаем из localStorage, чтобы не терять после обновления страницы
  const [slots, setSlots] = useState<TimeSlot[]>(loadSlotsFromStorage);
  const [bookings, setBookings] = useState<Booking[]>(loadBookingsFromStorage);
  // Состояние для новостей — загружаем из localStorage, чтобы новости не пропадали с главной
  const [news, setNews] = useState<NewsItem[]>(loadNewsFromStorage);

  // Сохраняем новости в localStorage при каждом изменении (после обновления страницы они останутся)
  useEffect(() => {
    saveNewsToStorage(news);
  }, [news]);

  // Сохраняем слоты в localStorage при каждом изменении
  useEffect(() => {
    saveSlotsToStorage(slots);
  }, [slots]);

  // Сохраняем записи в localStorage при каждом изменении
  useEffect(() => {
    saveBookingsToStorage(bookings);
  }, [bookings]);

  // Сохраняем текущего пользователя в localStorage при входе/выходе и смене профиля
  useEffect(() => {
    saveCurrentUserToStorage(currentUser);
  }, [currentUser]);

  // Обработчик выхода пользователя (очищаем и state, и localStorage через saveCurrentUserToStorage в useEffect)
  const handleLogout = () => {
    setCurrentUser(null);
  };

  // Создание записи пациентом
  const handleCreateBookingByUser = (payload: {
    date: string;
    time: string;
    lastName: string;
    firstName: string;
    phone?: string;
  }) => {
    if (!currentUser) return;
    const newBooking: Booking = {
      id: `b-${Date.now()}`,
      specialistId: 'spec1',
      userId: currentUser.id,
      date: payload.date,
      time: payload.time,
      lastName: payload.lastName,
      firstName: payload.firstName,
      phone: payload.phone,
      status: 'active'
    };
    setBookings((prev) => [...prev, newBooking]);
    // Помечаем слот как занятый
    setSlots((prev) =>
      prev.map((s) =>
        s.date === payload.date && s.time === payload.time && s.specialistId === 'spec1'
          ? { ...s, status: 'busy' }
          : s
      )
    );
  };

  // Создание записи специалистом
  const handleCreateBookingBySpecialist = (payload: {
    date: string;
    time: string;
    lastName: string;
    firstName: string;
    phone?: string;
  }) => {
    if (!currentUser) return;
    const newBooking: Booking = {
      id: `b-${Date.now()}`,
      specialistId: currentUser.id,
      date: payload.date,
      time: payload.time,
      lastName: payload.lastName,
      firstName: payload.firstName,
      phone: payload.phone,
      status: 'active'
    };
    setBookings((prev) => [...prev, newBooking]);
    setSlots((prev) =>
      prev.map((s) =>
        s.date === payload.date &&
        s.time === payload.time &&
        s.specialistId === currentUser.id
          ? { ...s, status: 'busy' }
          : s
      )
    );
  };

  // Добавление новости специалистом
  const handleAddNews = (payload: {
    title: string;
    excerpt: string;
    imageUrl: string;
  }) => {
    const newItem: NewsItem = {
      id: `n-${Date.now()}`,
      title: payload.title,
      excerpt: payload.excerpt,
      imageUrl: payload.imageUrl,
      date: new Date().toISOString(),
      source: 'manual'
    };
    setNews((prev) => [newItem, ...prev]);
  };

  // Обновление существующей новости специалистом
  const handleUpdateNews = (payload: {
    id: string;
    title: string;
    excerpt: string;
    imageUrl: string;
  }) => {
    setNews((prev) =>
      prev.map((item) =>
        item.id === payload.id
          ? { ...item, title: payload.title, excerpt: payload.excerpt, imageUrl: payload.imageUrl }
          : item
      )
    );
  };

  // Добавление нового свободного слота специалистом (настройка расписания)
  const handleCreateSlotBySpecialist = (payload: { date: string; time: string }) => {
    if (!currentUser) return;
    // Проверяем, что такого слота для этого специалиста и даты ещё нет
    const exists = slots.some(
      (s) =>
        s.specialistId === currentUser.id &&
        s.date === payload.date &&
        s.time === payload.time
    );
    if (exists) return;
    const newSlot: TimeSlot = {
      id: `s-${Date.now()}`,
      specialistId: currentUser.id,
      date: payload.date,
      time: payload.time,
      status: 'free'
    };
    setSlots((prev) => [...prev, newSlot]);
  };

  // Удаление свободного слота специалистом (пометка, что в это время он не принимает)
  const handleDeleteSlotBySpecialist = (slotId: string) => {
    if (!currentUser) return;
    setSlots((prev) =>
      prev.filter(
        (s) =>
          !(
            s.id === slotId &&
            s.specialistId === currentUser.id &&
            s.status === 'free'
          )
      )
    );
  };

  // Добавление нескольких слотов за раз (диапазон времени с шагом) для одной даты
  const handleCreateSlotsBatchBySpecialist = (payload: {
    date: string;
    times: string[];
  }) => {
    if (!currentUser) return;
    const newSlots: TimeSlot[] = payload.times
      .filter((time) => {
        const exists = slots.some(
          (s) =>
            s.specialistId === currentUser.id &&
            s.date === payload.date &&
            s.time === time
        );
        return !exists;
      })
      .map((time, index) => ({
        id: `s-${Date.now()}-${index}`,
        specialistId: currentUser.id,
        date: payload.date,
        time,
        status: 'free' as const
      }));
    if (newSlots.length > 0) setSlots((prev) => [...prev, ...newSlots]);
  };

  return (
    // Базовый layout: шапка и область контента
    <div className="min-h-screen bg-slate-50">
      {/* Шапка с навигацией по ролям */}
      <Header currentUser={currentUser} onLogout={handleLogout} />

      {/* Область роутинга: разные страницы по URL */}
      <Routes>
        <Route path="/" element={<HomePage currentUser={currentUser} news={news} />} />
        <Route
          path="/login"
          element={<AuthPage mode="login" onAuth={setCurrentUser} />}
        />
        <Route
          path="/register"
          element={<AuthPage mode="register" onAuth={setCurrentUser} />}
        />
        <Route
          path="/profile"
          element={
            <ProfilePage
              currentUser={currentUser}
              onUpdateUser={setCurrentUser}
            />
          }
        />
        <Route
          path="/book"
          element={
            <BookingPage
              currentUser={currentUser}
              slots={slots}
              bookings={bookings}
              onCreateBooking={handleCreateBookingByUser}
            />
          }
        />
        <Route path="/book/success" element={<BookingSuccessPage />} />
        <Route path="/cancel" element={<CancelBookingPage />} />
        <Route
          path="/my-bookings"
          element={<MyBookingsPage currentUser={currentUser} bookings={bookings} />}
        />
        <Route
          path="/specialist/schedule"
          element={
            <SpecialistSchedulePage
              currentUser={currentUser}
              slots={slots}
              bookings={bookings}
              onCreateBySpecialist={handleCreateBookingBySpecialist}
              onCreateSlot={handleCreateSlotBySpecialist}
              onCreateSlotsBatch={handleCreateSlotsBatchBySpecialist}
              onDeleteSlot={handleDeleteSlotBySpecialist}
            />
          }
        />
        <Route
          path="/specialist/news"
          element={
            <SpecialistNewsPage
              currentUser={currentUser}
              news={news}
              onAddNews={handleAddNews}
              onUpdateNews={handleUpdateNews}
            />
          }
        />
      </Routes>
    </div>
  );
};

export default App;

