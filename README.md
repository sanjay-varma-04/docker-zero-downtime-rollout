# Zero-Downtime App Updates with Docker

Update a running app from **v1.0 to v2.0** without users seeing a single error.

**🎬 [Watch the 3-minute explainer](https://sanjay-varma-04.github.io/docker-zero-downtime-rollout/video/)** · **🧭 [Open the interactive flow diagram](https://sanjay-varma-04.github.io/docker-zero-downtime-rollout/rollout-flow.html)**

---

## 1. The Problem

Most people update a Docker app like this:

```bash
docker stop my-app
docker run my-app:v2
```

Between those two commands **the app is down**. Every user who visits in that moment sees an error such as `502 Bad Gateway` or `Connection refused`.

For an online store, a bank or any website, a few seconds of errors means unhappy users and lost money.

---

## 2. How We Solve It

We never stop the old version until the new one is ready:

1. Keep **v1** running.
2. Start **v2** next to it.
3. Let Docker check that v2 is **healthy**.
4. Only then, remove v1.

**Nginx** stands in front of both versions and always sends users to the one that works. Users never talk to the app directly, so they never notice the switch.

---

## 3. Tech Stack & Architecture

| Tool | What it does here |
|---|---|
| **Docker** | Packages the app into containers |
| **Docker Compose** | Starts Nginx and the app with one command |
| **Docker HEALTHCHECK** | Checks every 5 seconds that the app is working |
| **Nginx** | Sends user traffic to a working container |
| **Python + Flask + Gunicorn** | The small demo web app |
| **Bash** | `deploy.sh` runs the update; `test.sh` proves there are zero errors |

![Architecture](docs/architecture.png)

---

## 4. The Diagram, Step by Step

| Step | In one line |
|---|---|
| **1. Sends request** | The user opens the website, and the request goes to Nginx. |
| **2. Routes to v1** | Nginx passes the request to the old version (`app_v1`). |
| **3. Start app_v2** | `deploy.sh` starts the new version, and the old one keeps working. |
| **4. Reports healthy** | Docker's health check confirms the new version is working. |
| **5. Stop & remove v1** | Only now does `deploy.sh` remove the old version. |
| **6. Fails over to v2** | Nginx sees v1 is gone and sends traffic to v2 on its own. |
| **7. 200 OK** | The user gets a normal answer every time, with zero errors. |

Helper boxes at the bottom of the diagram:

- **test.sh** pretends to be a user, sends a request every 0.2 seconds and counts errors.
- **nginx.conf** tells Nginx "try v1 first; if it's gone, use v2".
- **HEALTHCHECK** is how Docker knows a container is really ready.

### Rollout Flow (step by step, including the safety stop)

![Rollout flow](docs/rollout-flow.png)

> **Interactive version:** [open the live diagram](https://sanjay-varma-04.github.io/docker-zero-downtime-rollout/rollout-flow.html). Click any box to see the exact lines of code behind it on GitHub, and switch between light and dark themes. It was made with [Archify](https://github.com/tt-a1i/archify).

The red lane shows the safety stop: if v2 never becomes healthy, `deploy.sh` stops and **v1 keeps serving**, so a broken release never reaches users.

---

## 5. Clone It and Run It in Your Environment

### What you need

| | |
|---|---|
| **Docker** | [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Mac / Windows) or Docker Engine + Compose plugin (Linux) |
| **Git** | To clone the repo |
| **A Bash terminal** | Mac / Linux: the built-in terminal. Windows: **WSL** or **Git Bash** |

Check that Docker is ready:

```bash
docker --version
docker compose version
```

### Step 1: Clone the repo

```bash
git clone https://github.com/sanjay-varma-04/docker-zero-downtime-rollout.git
cd docker-zero-downtime-rollout
chmod +x deploy.sh test.sh
```

### Step 2: Start version 1.0

```bash
docker compose up -d --build
```

Open **http://localhost:8080** in your browser, or run:

```bash
curl http://localhost:8080/
# {"hostname":"a1b2c3d4e5f6","version":"1.0"}
```

> **Port 8080 already in use?** Pick any free port with `APP_PORT`:
> ```bash
> export APP_PORT=9090
> docker compose up -d --build
> ```
> Keep the same terminal (or `export` it again), so `test.sh` uses the same port.

### Step 3: Start the traffic test (Terminal 1)

```bash
./test.sh 60
```

You will see a new line about every 0.2 seconds:

```
#1 -> 200 OK
#2 -> 200 OK
...
```

### Step 4: Run the update (Terminal 2, while the test is running)

```bash
./deploy.sh
```

```
Step 1: Start app_v2 (app_v1 keeps serving users)
Step 2: Wait until app_v2 is healthy
  app_v2 is: starting
  app_v2 is: healthy
Step 3: Remove app_v1 (Nginx now sends everyone to app_v2)
Done! All traffic is now on v2.0
```

### Step 5: Check the result

When `test.sh` finishes:

```
--------------------------------
Total requests : 270
Failed requests: 0
Result: PASS (zero downtime)
```

The app is now on version 2.0:

```bash
curl http://localhost:8080/
# {"hostname":"f6e5d4c3b2a1","version":"2.0"}
```

### Step 6: Clean up

```bash
docker compose --profile v2 down
```

### Run it again

`deploy.sh` removes v1, so to repeat the demo start fresh:

```bash
docker compose --profile v2 down
docker compose up -d --build
```

---

## Bonus: Try a Broken Release

See what happens when the new version is broken:

```bash
docker compose up -d --build
SIMULATE_UNHEALTHY=true docker compose --profile v2 up -d app_v2
docker ps                    # app_v2 shows (unhealthy)
curl http://localhost:8080/  # still answered by v1.0
```

Users stay on the working version, and the broken one never gets their traffic.

---

## Project Files

```
app/app.py            The web app: "/" shows the version, "/health" is used by Docker
app/requirements.txt  Python packages
Dockerfile            Builds the app image (small, non-root, with a health check)
nginx/nginx.conf      Try v1 first; if it's down, use v2
nginx/Dockerfile      Builds the Nginx image
docker-compose.yml    Runs Nginx + app_v1 (app_v2 starts during the update)
deploy.sh             The zero-downtime update: v1 -> v2
test.sh               Sends requests non-stop and counts errors
docs/architecture.png The architecture diagram
docs/rollout-flow.png The rollout flow diagram
docs/rollout-flow.html Interactive rollout flow (boxes link to the code)
docs/rollout-flow.json Source of the rollout flow diagram (Archify)
docs/video/           3-minute animated explainer with voice and captions
```

## License

MIT, free to use, copy and change.
