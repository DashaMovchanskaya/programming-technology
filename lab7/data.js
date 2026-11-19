const SEED_PREFS = [
    {
        id: '1',
        description: 'Пара по матанализу, желательно утром',
        dayOfWeek: 'Вторник',
        timeStart: '10:00',
        timeEnd: '11:30',
        importance: 3,
        createdAt: new Date('2026-01-10T09:00:00'),
        author: 'Иванов Иван',
        photoLink: 'http://fpmi.bsu.by/ImgFpmi/Cache/banner_61403.jpg'
    },
    {
        id: '2',
        description: 'Семинар по дискретной математике',
        dayOfWeek: 'Четверг',
        timeStart: '14:00',
        timeEnd: '15:30',
        importance: 2,
        createdAt: new Date('2026-01-11T10:15:00'),
        author: 'Иванов Иван'
    },
    {
        id: '3',
        description: 'Лекция по программированию',
        dayOfWeek: 'Понедельник',
        timeStart: '08:30',
        timeEnd: '10:00',
        importance: 3,
        createdAt: new Date('2026-01-12T08:00:00'),
        author: 'Петров Петр'
    },
    {
        id: '4',
        description: 'Консультация по курсовой',
        dayOfWeek: 'Среда',
        timeStart: '16:00',
        timeEnd: '17:30',
        importance: 1,
        createdAt: new Date('2026-01-13T12:30:00'),
        author: 'Сидоров Сидор'
    },
    {
        id: '5',
        description: 'Лабораторная по физике',
        dayOfWeek: 'Пятница',
        timeStart: '11:00',
        timeEnd: '12:30',
        importance: 2,
        createdAt: new Date('2026-01-14T09:45:00'),
        author: 'Иванов Иван'
    },
    {
        id: '6',
        description: 'Практика по английскому',
        dayOfWeek: 'Суббота',
        timeStart: '10:00',
        timeEnd: '11:30',
        importance: 1,
        createdAt: new Date('2026-01-15T14:00:00'),
        author: 'Петров Петр'
    },
    {
        id: '7',
        description: 'Зачёт по истории',
        dayOfWeek: 'Понедельник',
        timeStart: '13:00',
        timeEnd: '14:30',
        importance: 3,
        createdAt: new Date('2026-01-16T10:00:00'),
        author: 'Сидоров Сидор'
    },
    {
        id: '8',
        description: 'Семинар по экономике',
        dayOfWeek: 'Вторник',
        timeStart: '15:00',
        timeEnd: '16:30',
        importance: 2,
        createdAt: new Date('2026-01-17T11:20:00'),
        author: 'Иванов Иван'
    },
    {
        id: '9',
        description: 'Лекция по базам данных',
        dayOfWeek: 'Среда',
        timeStart: '09:00',
        timeEnd: '10:30',
        importance: 3,
        createdAt: new Date('2026-01-18T08:30:00'),
        author: 'Петров Петр'
    },
    {
        id: '10',
        description: 'Курсовая работа, обсуждение',
        dayOfWeek: 'Четверг',
        timeStart: '12:00',
        timeEnd: '13:30',
        importance: 2,
        createdAt: new Date('2026-01-19T13:00:00'),
        author: 'Сидоров Сидор'
    },
    {
        id: '11',
        description: 'Лабораторная по химии',
        dayOfWeek: 'Пятница',
        timeStart: '14:00',
        timeEnd: '15:30',
        importance: 1,
        createdAt: new Date('2026-01-20T09:15:00'),
        author: 'Иванов Иван'
    },
    {
        id: '12',
        description: 'Практика по математике',
        dayOfWeek: 'Суббота',
        timeStart: '08:30',
        timeEnd: '10:00',
        importance: 3,
        createdAt: new Date('2026-01-21T10:45:00'),
        author: 'Петров Петр'
    },
    {
        id: '13',
        description: 'Лекция по философии',
        dayOfWeek: 'Понедельник',
        timeStart: '16:00',
        timeEnd: '17:30',
        importance: 2,
        createdAt: new Date('2026-01-22T12:00:00'),
        author: 'Сидоров Сидор'
    },
    {
        id: '14',
        description: 'Семинар по политологии',
        dayOfWeek: 'Вторник',
        timeStart: '11:00',
        timeEnd: '12:30',
        importance: 1,
        createdAt: new Date('2026-01-23T14:30:00'),
        author: 'Иванов Иван'
    },
    {
        id: '15',
        description: 'Лабораторная по электротехнике',
        dayOfWeek: 'Среда',
        timeStart: '13:00',
        timeEnd: '14:30',
        importance: 3,
        createdAt: new Date('2026-01-24T08:00:00'),
        author: 'Петров Петр'
    },
    {
        id: '16',
        description: 'Консультация перед экзаменом',
        dayOfWeek: 'Четверг',
        timeStart: '10:00',
        timeEnd: '11:30',
        importance: 2,
        createdAt: new Date('2026-01-25T09:00:00'),
        author: 'Сидоров Сидор'
    },
    {
        id: '17',
        description: 'Практика по информатике',
        dayOfWeek: 'Пятница',
        timeStart: '16:00',
        timeEnd: '17:30',
        importance: 3,
        createdAt: new Date('2026-01-26T11:00:00'),
        author: 'Иванов Иван'
    },
    {
        id: '18',
        description: 'Семинар по психологии',
        dayOfWeek: 'Суббота',
        timeStart: '12:00',
        timeEnd: '13:30',
        importance: 1,
        createdAt: new Date('2026-01-27T13:15:00'),
        author: 'Петров Петр'
    },
    {
        id: '19',
        description: 'Лекция по праву',
        dayOfWeek: 'Понедельник',
        timeStart: '09:00',
        timeEnd: '10:30',
        importance: 2,
        createdAt: new Date('2026-01-28T10:30:00'),
        author: 'Сидоров Сидор'
    },
    {
        id: '20',
        description: 'Лабораторная по сетям',
        dayOfWeek: 'Вторник',
        timeStart: '13:00',
        timeEnd: '14:30',
        importance: 3,
        createdAt: new Date('2026-01-29T08:45:00'),
        author: 'Иванов Иван'
    },
    {
        id: '21',
        description: 'Курсовая по веб-разработке',
        dayOfWeek: 'Среда',
        timeStart: '15:00',
        timeEnd: '16:30',
        importance: 2,
        createdAt: new Date('2026-01-30T09:30:00'),
        author: 'Петров Петр'
    }
];

const SEED_USERS = [
    { name: 'Иванов Иван',   login: 'ivanov',  password: '1234',  role: 'Преподаватель' },
    { name: 'Петров Петр',   login: 'petrov',  password: '1234',  role: 'Менеджер' },
    { name: 'Сидоров Сидор', login: 'sidorov', password: '1234',  role: 'Преподаватель' },
    { name: 'Администратор', login: 'admin',   password: 'admin', role: 'Администратор' }
];
