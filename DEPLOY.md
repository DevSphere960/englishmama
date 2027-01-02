# EnglishMama: How to Update the Live Site

Live site: https://englishmama.network
It runs on a VPS with Docker. Use this guide instead of `DOCKER_GUIDE.md`, which is out of date.

**Never write passwords, keys or the server IP in this file.** It goes to GitHub.

| Word       | Meaning                                         |
| ---------- | ----------------------------------------------- |
| **Mac**    | A terminal on your own computer                 |
| **VPS**    | A terminal connected to the server              |
| `app`      | Container with PHP, Node and npm                |
| `web`      | Container with nginx, which visitors connect to |
| `postgres` | Container with the live database                |

You don't need to install Node or npm on the VPS. They are inside the `app` container.

---

## 1. Connect to the VPS with VS Code (set up once)

1. In VS Code, open **Extensions** and install **Remote - SSH** (by Microsoft).
2. Press `Cmd+Shift+P`, choose **Remote-SSH: Add New SSH Host** and type:
    ```
    ssh root@YOUR_SERVER_IP
    ```
    Use the username and IP from your hosting company.
3. Press `Cmd+Shift+P`, choose **Remote-SSH: Connect to Host** and pick the server. Enter the password if it asks.
4. When the bottom-left corner shows **SSH: ...**, open **Terminal > New Terminal**. This is your **VPS** terminal.

Without VS Code, run the same `ssh root@YOUR_SERVER_IP` command in any Mac terminal.

### Find the project folder

On the **VPS**:

```bash
docker ps
docker inspect englishmama_app --format '{{ index .Config.Labels "com.docker.compose.project.working_dir" }}'
```

The second command prints the folder. Go into it, and do this every time you connect:

```bash
cd /the/path/it/printed
docker compose ps
```

`app`, `web` and `postgres` should all be running.

---

## 2. Update the live site (every time)

### Step 1: Send your code to GitHub

On your **Mac**, in the project folder:

```bash
git status
git add -A
git commit -m "Describe what changed"
git push
```

Look at the `git status` list before you commit. `.env` and `credential.txt` must never be in it.

### Step 2: Back up the live database

On the **VPS**, in the project folder:

```bash
mkdir -p ~/backups
docker compose exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > ~/backups/englishmama_$(date +%F_%H-%M).sql
ls -lh ~/backups
```

The newest file must not be 0 bytes. If it is, stop here.

### Step 3: Get the new code

```bash
git pull
```

### Step 4: Install packages and build

Run these one at a time. If one fails, stop and see section 5.

```bash
docker compose exec app composer install --optimize-autoloader
docker compose exec app npm install --legacy-peer-deps
docker compose exec app npm run build
```

The build must end with `✓ built in ...`. If it says `Missing packages`, run the `npm install` line again and then build again.

### Step 5: Update the database and restart

```bash
docker compose exec app php artisan migrate --force
docker compose exec app php artisan optimize
docker compose exec app chown -R www-data:www-data storage bootstrap/cache
docker compose restart app
docker compose restart web
```

### Step 6: Check the site

1. Open https://englishmama.network and press `Cmd+Shift+R`.
2. Log in as coach at https://englishmama.network/coach.
3. Sign a PDF, and open the page you changed.

---

## 3. When you need more than a normal update

### You changed `Dockerfile`, `docker-compose.yml` or files in `docker/`

Do steps 1 to 3, then run this, then continue from step 4:

```bash
docker compose up -d --build
```

### You changed `.env` on the server

Open `.env` in VS Code while connected to the VPS, save it, then run:

```bash
docker compose up -d
docker compose exec app php artisan optimize
docker compose restart web
```

These must have a value: `APP_KEY`, `APP_URL`, `DB_PASSWORD`, `PGADMIN_PASSWORD`, `PAYPAL_CLIENT_SECRET`.

- Don't change `APP_KEY` on a working site. Everyone is logged out, and saved encrypted settings can't be read any more.
- Changing `DB_PASSWORD` here doesn't change the password inside the database, so the site would lose its connection.

### Uploaded cover images are large and slow

```bash
docker compose exec app php artisan images:shrink
docker compose exec app chown -R www-data:www-data storage
```

---

## 4. Useful commands

Run these on the **VPS**, in the project folder.

| What you want                  | Command                                                       |
| ------------------------------ | ------------------------------------------------------------- |
| See what is running            | `docker compose ps`                                           |
| See the last Laravel errors    | `docker compose exec app tail -n 50 storage/logs/laravel.log` |
| See container messages         | `docker compose logs --tail=50 app web`                       |
| Clear all caches               | `docker compose exec app php artisan optimize:clear`          |
| See database updates           | `docker compose exec app php artisan migrate:status`          |
| See which version is live      | `git log -1`                                                  |
| Open a terminal inside the app | `docker compose exec app bash` (type `exit` to leave)         |
| Restart everything             | `docker compose restart`                                      |
| Check disk space               | `df -h`                                                       |
| Check memory                   | `free -h`                                                     |

---

## 5. Fixing problems

**Signing a PDF doesn't work**
Run all of step 4 again. The `pdf-lib` package was missing when the site was built.

**"A copy could not be saved", or uploads fail**

```bash
docker compose exec app chown -R www-data:www-data storage
```

**The build says `Killed`**
The VPS ran out of memory. Check with `free -h`. If the Swap line shows 0, add 2 GB once, then build again:

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

**`git pull` says local changes would be overwritten**
See which files changed:

```bash
git status
```

If it is only `package-lock.json`, run the lines below. If other files are listed, somebody edited them on the server, so look at them first.

```bash
git restore package-lock.json
git pull
```

**The site shows "502 Bad Gateway"**

```bash
docker compose restart app
docker compose restart web
```

**The site shows "500" or a blank page**
Look at the last Laravel errors (section 4). Then clear the caches.

**You still see the old version**
Press `Cmd+Shift+R`. If that doesn't help, run step 5 again.

---

## 6. Go back to an older version

Find the last version that worked, and switch to it:

```bash
git log --oneline -10
git checkout VERSION_ID
```

Then run step 4, and these lines from step 5:

```bash
docker compose exec app php artisan optimize
docker compose restart app
docker compose restart web
```

When the problem is fixed, run `git checkout main` and do a normal update.

This changes the code only. The database stays as it is.

---

## 7. Never run these on the live server

| Command                                               | What it does                         |
| ----------------------------------------------------- | ------------------------------------ |
| `docker compose down -v`                              | Deletes the database and all uploads |
| `docker volume rm` or `docker system prune --volumes` | Can delete the database and uploads  |
| `php artisan migrate:fresh` or `migrate:refresh`      | Empties the database                 |
| `php artisan db:seed`                                 | Adds demo data to the live site      |
| `php artisan key:generate`                            | Replaces `APP_KEY` (see section 3)   |
