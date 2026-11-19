class View {
    static IMPORTANCE_LABELS = { 1: 'Низкая (1)', 2: 'Средняя (2)', 3: 'Высокая (3)' };

    #cards;
    #profile;
    #pageInfo;
    #prevBtn;
    #nextBtn;
    #usersBody;
    #prefForm;
    #prefTitle;

    constructor(doc = document) {
        this.#cards = doc.getElementById('cards-container');
        this.#profile = doc.getElementById('user-profile');
        this.#pageInfo = doc.getElementById('page-info');
        this.#prevBtn = doc.getElementById('prev-page');
        this.#nextBtn = doc.getElementById('next-page');
        this.#usersBody = doc.getElementById('users-body');
        this.#prefForm = doc.getElementById('pref-form');
        this.#prefTitle = doc.getElementById('pref-form-title');
    }

    #el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    #button(text, className, action, dataset = {}) {
        const btn = this.#el('button', className, text);
        btn.type = 'button';
        btn.dataset.action = action;
        Object.assign(btn.dataset, dataset);
        return btn;
    }


    renderHeader(user) {
        this.#profile.replaceChildren();
        if (user) {
            this.#profile.append(
                this.#el('span', null, `${user.name} (${user.role})`),
                this.#button('Выйти', 'btn-logout', 'logout')
            );
        } else {
            const guest = this.#el('span', null, 'Гость');
            guest.style.color = '#bdc3c7';
            const link = this.#el('a', 'btn-primary', 'Войти');
            link.href = '#screen-auth';
            this.#profile.append(guest, link);
        }
    }

    applyAccess(user) {
        document.querySelectorAll('[data-requires]').forEach(node => {
            const need = node.dataset.requires;
            node.hidden = !(user && (need === '*' || user.role === need));
        });
    }

    renderCard(obj, canEdit) {
        const card = this.#el('div', 'card');
        card.id = `card-${obj.id}`;

        const importance = this.#el('p', null, 'Важность: ');
        importance.append(this.#el('strong', null, View.IMPORTANCE_LABELS[obj.importance] || obj.importance));

        const description = this.#el('p', null, obj.description);
        
        const author = this.#el('p', null, obj.author);
        
        card.append(
            this.#el('h3', null, obj.dayOfWeek),
            this.#el('p', null, `Время: ${obj.timeStart} - ${obj.timeEnd}`),
            importance,
            description,
            author
        );

        if (canEdit) {
            const actions = this.#el('div', 'card-actions');
            actions.append(
                this.#button('Редактировать', 'btn-edit', 'edit', { id: obj.id }),
                this.#button('Удалить', 'btn-delete', 'delete', { id: obj.id })
            );
            card.append(actions);
        }
        return card;
    }

    renderList(objs, user) {
        this.#cards.replaceChildren();
        if (objs.length === 0) {
            this.#cards.append(this.#el('p', null, 'Пожеланий не найдено.'));
            return;
        }
        objs.forEach(obj => this.#cards.append(this.renderCard(obj, !!user && user.name === obj.author)));
    }

    renderPagination(page, pages) {
        this.#pageInfo.textContent = `Страница ${page} из ${pages}`;
        this.#prevBtn.disabled = page <= 1;
        this.#nextBtn.disabled = page >= pages;
    }

    renderUsers(users, currentLogin) {
        this.#usersBody.replaceChildren();
        users.forEach(u => {
            const row = this.#el('tr');
            const actions = this.#el('td');
            const del = this.#button('Удалить', 'btn-delete', 'delete-user', { login: u.login });
            if (u.login === currentLogin) {
                del.disabled = true;
                del.title = 'Нельзя удалить самого себя';
            }
            actions.append(del);
            row.append(
                this.#el('td', null, u.name),
                this.#el('td', null, u.role),
                this.#el('td', null, u.login),
                actions
            );
            this.#usersBody.append(row);
        });
    }

    setPrefForm(obj) {
        const f = this.#prefForm;
        f.reset();
        f.elements.id.value = obj ? obj.id : '';
        if (obj) {
            f.elements.dayOfWeek.value = obj.dayOfWeek;
            f.elements.timeStart.value = obj.timeStart;
            f.elements.timeEnd.value = obj.timeEnd;
            f.elements.importance.value = String(obj.importance);
            f.elements.description.value = obj.description;
        }
        this.#prefTitle.textContent = obj ? 'Редактировать пожелание' : 'Добавить пожелание';
        this.showMessage('pref-error', '');
    }

    showMessage(elementId, text) {
        const node = document.getElementById(elementId);
        if (node) node.textContent = text;
    }
}
