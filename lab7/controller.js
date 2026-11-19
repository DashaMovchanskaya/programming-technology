(function () {
    'use strict';

    const PAGE_SIZE = 10;
    const KEYS = {
        prefs: 'schedule.prefs',
        users: 'schedule.users',
        session: 'schedule.session'
    };

    const prefs = new PrefCollection([], KEYS.prefs);
    if (!prefs.restore()) prefs.addAll(SEED_PREFS);

    const users = new UserCollection([], KEYS.users);
    if (!users.restore()) users.addAll(SEED_USERS);

    const view = new View();

    let currentUser = null;   
    let page = 1;

    const savedLogin = Store.read(KEYS.session);
    if (savedLogin) {
        currentUser = users.getUser(savedLogin);
        if (!currentUser) Store.remove(KEYS.session);
    }

    const $ = id => document.getElementById(id);

    const PROTECTED = {
        '#screen-admin': u => !!u && u.role === 'Администратор',
        '#screen-modal': u => !!u
    };

    function guard() {
        const allowed = PROTECTED[location.hash];
        if (allowed && !allowed(currentUser)) {
            location.hash = currentUser ? '#screen-prefs' : '#screen-auth';
        }
    }

    function readFilter() {
        const form = $('filter-form');
        const data = new FormData(form);
        return {
            filter: {
                dayOfWeek: String(data.get('day') || '').trim(),
                author: data.get('mine') && currentUser ? currentUser.name : ''
            },
            sort: String(data.get('sort') || 'createdAt')
        };
    }

    function render() {
        const { filter, sort } = readFilter();

        const total = prefs.getCount(filter);
        const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
        page = Math.min(Math.max(page, 1), pages);

        view.renderHeader(currentUser);
        view.applyAccess(currentUser);
        view.renderList(prefs.getObjs((page - 1) * PAGE_SIZE, PAGE_SIZE, filter, sort), currentUser);
        view.renderPagination(page, pages);

        if (currentUser && currentUser.role === 'Администратор') {
            view.renderUsers(users.getUsers(), currentUser.login);
        }
    }

    function onLoginSubmit(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const { login, password } = Object.fromEntries(new FormData(form));

        const user = users.authenticate(String(login).trim(), String(password));
        if (!user) {
            view.showMessage('login-error', 'Неверный логин или пароль');
            return;
        }
        currentUser = user;
        Store.write(KEYS.session, user.login);
        form.reset();
        view.showMessage('login-error', '');
        page = 1;
        location.hash = '#screen-prefs';
        render();
    }

    function logout() {
        currentUser = null;
        Store.remove(KEYS.session);
        $('filter-form').reset();
        page = 1;
        location.hash = '#screen-prefs';
        render();
    }

    function onPrefSubmit(event) {
        event.preventDefault();
        if (!currentUser) return;

        const data = Object.fromEntries(new FormData(event.currentTarget));
        const fields = {
            dayOfWeek: data.dayOfWeek,
            timeStart: data.timeStart,
            timeEnd: data.timeEnd,
            importance: Number(data.importance),
            description: String(data.description).trim()
        };

        let ok;
        if (data.id) {
            const existing = prefs.getObj(data.id);
            if (!existing || existing.author !== currentUser.name) {
                view.showMessage('pref-error', 'Можно редактировать только свои пожелания');
                return;
            }
            ok = prefs.editObj(data.id, fields);
        } else {
            ok = prefs.addObj({
                id: prefs.generateId(),
                createdAt: new Date(),
                author: currentUser.name,
                ...fields
            });
        }

        if (!ok) {
            view.showMessage('pref-error', prefs.lastError.replace(/^(addObj|editObj): /, ''));
            return;
        }
        view.showMessage('pref-error', '');
        page = 1;
        location.hash = '#screen-prefs';
        render();
    }

    function onCardsClick(event) {
        const button = event.target.closest('[data-action]');
        if (!button || !event.currentTarget.contains(button)) return;

        const obj = prefs.getObj(button.dataset.id);
        if (!obj || !currentUser || obj.author !== currentUser.name) return;

        if (button.dataset.action === 'edit') {
            view.setPrefForm(obj);
            location.hash = '#screen-modal';
        } else if (button.dataset.action === 'delete') {
            if (confirm(`Удалить пожелание «${obj.dayOfWeek}, ${obj.timeStart}–${obj.timeEnd}»?`)) {
                prefs.removeObj(obj.id);
                render();
            }
        }
    }

    function onFilterChange() {
        page = 1;
        render();
    }

    function changePage(delta) {
        page += delta;
        render();
    }

    function onUserSubmit(event) {
        event.preventDefault();
        const form = event.currentTarget;
        const data = Object.fromEntries(new FormData(form));

        const ok = users.addUser({
            name: String(data.name).trim(),
            login: String(data.login).trim(),
            password: String(data.password),
            role: data.role
        });
        if (!ok) {
            view.showMessage('user-error', users.lastError);
            return;
        }
        form.reset();
        form.hidden = true;
        view.showMessage('user-error', '');
        render();
    }

    function onAdminClick(event) {
        const button = event.target.closest('[data-action]');
        if (!button) return;

        if (button.dataset.action === 'toggle-user-form') {
            const form = $('user-form');
            form.hidden = !form.hidden;
        } else if (button.dataset.action === 'delete-user') {
            const login = button.dataset.login;
            if (!currentUser || login === currentUser.login) return;

            const user = users.getUser(login);
            if (!user) return;

            if (user.role === 'Администратор' && users.countAdmins() <= 1) {
                alert('Нельзя удалить последнего администратора.');
                return;
            }

            if (confirm(`Удалить пользователя «${user.name}» и все его пожелания?`)) {
                const removedPrefs = prefs.removeByAuthor(user.name);
                users.removeUser(login);
                console.info(`Удалён пользователь ${login}, пожеланий удалено: ${removedPrefs}`);
                render();
            }
        }
    }

    $('login-form').addEventListener('submit', onLoginSubmit);
    $('pref-form').addEventListener('submit', onPrefSubmit);
    $('user-form').addEventListener('submit', onUserSubmit);

    $('filter-form').addEventListener('submit', event => { event.preventDefault(); onFilterChange(); });
    $('filter-form').addEventListener('input', onFilterChange);   

    $('prev-page').addEventListener('click', () => changePage(-1));
    $('next-page').addEventListener('click', () => changePage(+1));

    $('cards-container').addEventListener('click', onCardsClick);          
    $('user-profile').addEventListener('click', event => {              
        if (event.target.closest('[data-action="logout"]')) logout();
    });
    $('screen-admin').addEventListener('click', onAdminClick);             

    $('add-pref-link').addEventListener('click', () => view.setPrefForm(null));

    window.addEventListener('hashchange', () => {
        guard();
        if (location.hash !== '#screen-modal') view.showMessage('pref-error', '');
    });

    guard();
    render();
})();
