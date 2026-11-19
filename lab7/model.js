const DAYS_OF_WEEK = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
const IMPORTANCE_LEVELS = [1, 2, 3];
const ROLES = ['Преподаватель', 'Менеджер', 'Администратор'];

class Store {
    static read(key) {
        try {
            const raw = localStorage.getItem(key);
            return raw === null ? null : JSON.parse(raw);
        } catch (e) {
            console.warn(`Store.read("${key}"): ${e.message}`);
            return null;
        }
    }

    static write(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.warn(`Store.write("${key}"): ${e.message}`);
            return false;
        }
    }

    static remove(key) {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            console.warn(`Store.remove("${key}"): ${e.message}`);
        }
    }
}

class PrefCollection {
    #objs = [];
    #storageKey;
    #lastError = '';

    constructor(objs = [], storageKey = null) {
        this.#objs = [...objs];
        this.#storageKey = storageKey;
    }

    get lastError() {
        return this.#lastError;
    }

    get count() {
        return this.#objs.length;
    }

    #fail(message) {
        this.#lastError = message;
        console.warn(message);
        return false;
    }

    #isValidTime(str) {
        return typeof str === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(str);
    }

    #findError(obj, isEdit = false) {
        if (!obj || typeof obj !== 'object') return 'Ожидается объект';

        const fields = isEdit
            ? Object.keys(obj)
            : ['id', 'description', 'dayOfWeek', 'timeStart', 'timeEnd', 'importance', 'createdAt', 'author'];

        for (const key of fields) {
            const val = obj[key];
            switch (key) {
                case 'id':
                    if (typeof val !== 'string' || val.trim() === '') return 'id должен быть непустой строкой';
                    if (!isEdit && this.#objs.some(o => o.id === val)) return `Объект с id "${val}" уже существует`;
                    break;
                case 'description':
                    if (typeof val !== 'string' || val.trim() === '') return 'Описание не должно быть пустым';
                    if (val.length >= 200) return 'Описание должно быть короче 200 символов';
                    break;
                case 'dayOfWeek':
                    if (!DAYS_OF_WEEK.includes(val)) return 'Некорректный день недели';
                    break;
                case 'timeStart':
                case 'timeEnd':
                    if (!this.#isValidTime(val)) return 'Время должно быть в формате ЧЧ:ММ';
                    break;
                case 'importance':
                    if (!IMPORTANCE_LEVELS.includes(val)) return 'Важность должна быть 1, 2 или 3';
                    break;
                case 'createdAt':
                    if (!(val instanceof Date) || isNaN(val.getTime())) return 'Некорректная дата создания';
                    break;
                case 'author':
                    if (typeof val !== 'string' || val.trim() === '') return 'Автор не должен быть пустым';
                    break;
                case 'photoLink':
                    if (val !== undefined && typeof val !== 'string') return 'photoLink должен быть строкой';
                    break;
                default:
                    return `Неизвестное поле "${key}"`;
            }
        }

        if (!isEdit && !(obj.timeStart < obj.timeEnd)) {
            return 'Время начала должно быть раньше времени окончания';
        }
        return null;
    }

    #sort(arr, sortBy) {
        const byDateDesc = (a, b) => b.createdAt - a.createdAt;
        const copy = [...arr];
        switch (sortBy) {
            case 'importance':
                return copy.sort((a, b) => (b.importance - a.importance) || byDateDesc(a, b));
            case 'time':
                return copy.sort((a, b) =>
                    (DAYS_OF_WEEK.indexOf(a.dayOfWeek) - DAYS_OF_WEEK.indexOf(b.dayOfWeek)) ||
                    a.timeStart.localeCompare(b.timeStart));
            case 'id':
                return copy.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
            default: 
                return copy.sort(byDateDesc);
        }
    }

    #applyFilters(arr, filterConfig) {
        if (!filterConfig || typeof filterConfig !== 'object') return arr;

        const contains = (field, value) => String(field).toLowerCase().includes(String(value).toLowerCase());

        return arr.filter(obj => {
            for (const [key, value] of Object.entries(filterConfig)) {
                if (value === undefined || value === null || value === '') continue;

                switch (key) {
                    case 'description':
                    case 'author':
                    case 'dayOfWeek':
                        if (!contains(obj[key], value)) return false;
                        break;
                    case 'importance':
                        if (obj.importance !== Number(value)) return false;
                        break;
                    case 'createdAtFrom':
                        if (obj.createdAt < new Date(value)) return false;
                        break;
                    case 'createdAtTo':
                        if (obj.createdAt > new Date(value)) return false;
                        break;
                }
            }
            return true;
        });
    }

    save() {
        if (!this.#storageKey) return false;
        return Store.write(this.#storageKey, this.#objs);
    }

    restore() {
        if (!this.#storageKey) return false;
        const data = Store.read(this.#storageKey);
        if (!Array.isArray(data)) return false;

        this.#objs = data
            .map(o => ({ ...o, createdAt: new Date(o.createdAt) })) 
            .filter(o => !isNaN(o.createdAt.getTime()));
        return true;
    }

    

    /**
     * @param {number} skip  — сколько элементов пропустить (пагинация)
     * @param {number} top   — сколько элементов вернуть
     * @param {Object} filterConfig — description, author, dayOfWeek (подстрока, без учёта регистра),
     *                                importance, createdAtFrom, createdAtTo
     * @param {string} sortBy — 'createdAt' (по умолчанию, новые сверху) | 'importance' | 'time' | 'id'
     */
    getObjs(skip = 0, top = 10, filterConfig = undefined, sortBy = 'createdAt') {
        if (!Number.isInteger(skip) || skip < 0) {
            console.warn('getObjs: skip должен быть неотрицательным целым, использовано 0');
            skip = 0;
        }
        if (!Number.isInteger(top) || top <= 0) {
            console.warn('getObjs: top должен быть положительным целым, использовано 10');
            top = 10;
        }

        let result = this.#applyFilters(this.#objs, filterConfig);
        result = this.#sort(result, sortBy);
        return result.slice(skip, skip + top);
    }

    getCount(filterConfig = undefined) {
        return this.#applyFilters(this.#objs, filterConfig).length;
    }

    getObj(id) {
        if (typeof id !== 'string') {
            console.warn('getObj: id должен быть строкой');
            return null;
        }
        const found = this.#objs.find(o => o.id === id);
        return found ? { ...found } : null;
    }

    generateId() {
        const max = this.#objs.reduce((m, o) => Math.max(m, parseInt(o.id, 10) || 0), 0);
        return String(max + 1);
    }

    validateObj(obj) {
        const error = this.#findError(obj, false);
        this.#lastError = error || '';
        return error === null;
    }

    addObj(obj) {
        const error = this.#findError(obj, false);
        if (error) return this.#fail(`addObj: ${error}`);

        this.#objs.push({ ...obj });
        this.save();
        this.#lastError = '';
        return true;
    }

    editObj(id, obj) {
        if (typeof id !== 'string' || !obj || typeof obj !== 'object') {
            return this.#fail('editObj: неверные параметры');
        }
        for (const key of ['id', 'author', 'createdAt']) {
            if (key in obj) return this.#fail(`editObj: поле "${key}" нельзя изменять`);
        }

        const index = this.#objs.findIndex(o => o.id === id);
        if (index === -1) return this.#fail('editObj: объект с таким id не найден');

        const error = this.#findError(obj, true);
        if (error) return this.#fail(`editObj: ${error}`);

        const merged = { ...this.#objs[index], ...obj };
        if (!(merged.timeStart < merged.timeEnd)) {
            return this.#fail('editObj: время начала должно быть раньше времени окончания');
        }

        this.#objs[index] = merged;
        this.save();
        this.#lastError = '';
        return true;
    }

    removeObj(id) {
        if (typeof id !== 'string') return this.#fail('removeObj: id должен быть строкой');

        const index = this.#objs.findIndex(o => o.id === id);
        if (index === -1) return this.#fail('removeObj: объект не найден');

        this.#objs.splice(index, 1);
        this.save();
        this.#lastError = '';
        return true;
    }

    removeByAuthor(author) {
        if (typeof author !== 'string' || author.trim() === '') {
            return this.#fail('removeByAuthor: автор должен быть непустой строкой') || 0;
        }
        const before = this.#objs.length;
        this.#objs = this.#objs.filter(o => o.author !== author);
        const removed = before - this.#objs.length;
        if (removed > 0) this.save();
        return removed;
    }

    addAll(objs) {
        if (!Array.isArray(objs)) {
            console.warn('addAll: ожидается массив');
            return [];
        }
        const added = [];
        for (const obj of objs) {
            const error = this.#findError(obj, false);
            if (error) {
                console.warn(`addAll: объект пропущен — ${error}`);
                continue;
            }
            this.#objs.push({ ...obj });
            added.push({ ...obj });
        }
        if (added.length) this.save();
        return added;
    }

    clear() {
        this.#objs = [];
        this.save();
    }
}

class UserCollection {
    #users = [];
    #storageKey;
    #lastError = '';

    constructor(users = [], storageKey = null) {
        this.#users = [...users];
        this.#storageKey = storageKey;
    }

    get lastError() {
        return this.#lastError;
    }

    #fail(message) {
        this.#lastError = message;
        console.warn(message);
        return false;
    }

    #findError(user) {
        if (!user || typeof user !== 'object') return 'Ожидается объект';
        if (typeof user.name !== 'string' || user.name.trim() === '') return 'Укажите ФИО';
        if (typeof user.login !== 'string' || !/^[A-Za-z0-9_.-]{3,20}$/.test(user.login)) {
            return 'Логин: 3–20 символов, латиница, цифры и _ . -';
        }
        if (typeof user.password !== 'string' || user.password.length < 4) return 'Пароль: минимум 4 символа';
        if (!ROLES.includes(user.role)) return 'Некорректная роль';
        if (this.#users.some(u => u.login === user.login)) return `Логин "${user.login}" уже занят`;
        return null;
    }

    #publicView(user) {
        const { password, ...rest } = user;
        return rest;
    }

    save() {
        if (!this.#storageKey) return false;
        return Store.write(this.#storageKey, this.#users);
    }

    restore() {
        if (!this.#storageKey) return false;
        const data = Store.read(this.#storageKey);
        if (!Array.isArray(data)) return false;
        this.#users = data;
        return true;
    }

    getUsers() {
        return this.#users.map(u => this.#publicView(u));
    }

    getUser(login) {
        const found = this.#users.find(u => u.login === login);
        return found ? this.#publicView(found) : null;
    }

    countAdmins() {
        return this.#users.filter(u => u.role === 'Администратор').length;
    }

    authenticate(login, password) {
        const found = this.#users.find(u => u.login === login && u.password === password);
        return found ? this.#publicView(found) : null;
    }

    addUser(user) {
        const error = this.#findError(user);
        if (error) return this.#fail(error);

        this.#users.push({
            name: user.name.trim(), login: user.login, password: user.password, role: user.role
        });
        this.save();
        this.#lastError = '';
        return true;
    }

    addAll(users) {
        if (!Array.isArray(users)) return [];
        const added = users.filter(u => this.addUser(u));
        return added;
    }

    removeUser(login) {
        const index = this.#users.findIndex(u => u.login === login);
        if (index === -1) return this.#fail('Пользователь не найден');
        this.#users.splice(index, 1);
        this.save();
        this.#lastError = '';
        return true;
    }
}
