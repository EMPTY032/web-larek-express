# WebLarek · REST API интернет-магазина

**[Открыть реализацию в review](https://github.com/EMPTY032/web-larek-express/tree/review/backend/src)** · [Маршруты](https://github.com/EMPTY032/web-larek-express/tree/review/backend/src/routes) · [Ревью](https://github.com/EMPTY032/web-larek-express/pull/1)

Учебный сервер интернет-магазина. Клиент может получить каталог, отправить заказ, зарегистрироваться и запросить профиль. В этой версии сервер работает с локальной MongoDB.

**Стек** · Node.js, TypeScript, Express, MongoDB, Mongoose, JWT, Celebrate, Winston.

## Мой вклад

Реализовал маршруты и контроллеры для товаров, заказов и пользователей. Вынес проверку данных и обработку ошибок в middleware. Подключил логирование запросов и ошибок.

| Сценарий | Маршрут | Код |
| --- | --- | --- |
| Загрузить каталог | `GET /product` | [Товары](https://github.com/EMPTY032/web-larek-express/blob/review/backend/src/routes/product.ts) |
| Проверить данные и создать заказ | `POST /order` | [Заказы](https://github.com/EMPTY032/web-larek-express/blob/review/backend/src/routes/order.ts) |
| Создать аккаунт и войти | `POST /auth/register`, `POST /auth/login` | [Пользователи](https://github.com/EMPTY032/web-larek-express/blob/review/backend/src/routes/user.ts) |
| Получить текущий профиль | `GET /auth/user` | [Проверка авторизации](https://github.com/EMPTY032/web-larek-express/blob/review/backend/src/middlewares/auth.ts) |

## Локальный запуск API

Нужны Git, Node.js 22.12+, npm и MongoDB. Для базы можно использовать Docker. Команды рассчитаны на Bash или Zsh, свободные порты 27017 и 3000 и свежий клон.

```bash
git clone --branch review https://github.com/EMPTY032/web-larek-express.git
cd web-larek-express
npm ci
cd backend
npm ci
```

Установка в обеих папках нужна, потому что часть библиотек сервера объявлена в [корневом package.json](https://github.com/EMPTY032/web-larek-express/blob/review/package.json), а Express и Mongoose — в [backend/package.json](https://github.com/EMPTY032/web-larek-express/blob/review/backend/package.json).

[Сервер](https://github.com/EMPTY032/web-larek-express/blob/review/backend/src/app.ts) подключается к `mongodb://127.0.0.1:27017/weblarek`. Если локальной MongoDB нет, запустите отдельный контейнер.

```bash
docker run -d --name weblarek-local -p 127.0.0.1:27017:27017 mongo:7
```

В папке `backend` создайте локальный `.env` с двумя случайными ключами. Команда ниже не перезаписывает существующий файл. Не добавляйте его в Git.

```bash
node -e 'const key=()=>require("node:crypto").randomBytes(32).toString("hex"); require("node:fs").writeFileSync(".env","JWT_ACCESS_SECRET="+key()+"\nJWT_REFRESH_SECRET="+key()+"\n",{flag:"wx",mode:0o600})'
npm start
```

В другом терминале выполните `curl -i http://localhost:3000/product`. На новой базе каталог может быть пустым. Для проверки авторизации выполните `curl -i http://localhost:3000/auth/user` без cookie. Сервер должен отклонить запрос.

## Что можно улучшить

Собрать серверные зависимости в одном `package.json`, вынести адрес базы в переменную окружения и добавить интеграционный тест на получение профиля с действующим и просроченным токеном.
