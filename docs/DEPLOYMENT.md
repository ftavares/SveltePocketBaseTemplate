# Deployment Guide

## Prerequisites

- Docker and Docker Compose installed
- Domain name (optional, for production)
- SSL certificate (recommended for production)

## Environment Setup

### Development

```bash
# Copy environment template
cp .env.example .env

# Edit environment variables
nano .env
```

Required variables:

```env
POCKETBASE_URL=http://127.0.0.1:8090
NODE_ENV=development
```

### Production

```env
POCKETBASE_URL=https://api.yourdomain.com
NODE_ENV=production
```

## Docker Deployment

### Build and Run

```bash
# Build the Docker image
docker build -t testapp .

# Run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Manual Docker Run

```bash
docker run -d \
  --name testapp \
  -p 3000:3000 \
  -p 8090:8090 \
  -e NODE_ENV=production \
  -e POCKETBASE_URL=http://localhost:8090 \
  -v $(pwd)/pb_data:/pb_data \
  testapp
```

## Traditional Deployment

### Building for Production

```bash
# Install dependencies
cd app
npm ci

# Build the application
npm run build
```

### Running Production Build

```bash
# Start PocketBase
cd pb
./pocketbase serve --http=0.0.0.0:8090 &

# Start Node.js server
cd app
node build
```

## Reverse Proxy Setup

### Nginx

```nginx
# /etc/nginx/sites-available/testapp

upstream sveltekit {
    server localhost:3000;
}

upstream pocketbase {
    server localhost:8090;
}

server {
    listen 80;
    server_name yourdomain.com;

    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    # SvelteKit app
    location / {
        proxy_pass http://sveltekit;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # PocketBase API
    location /api {
        proxy_pass http://pocketbase;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # PocketBase Admin UI
    location /_/ {
        proxy_pass http://pocketbase;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Caddy

```
yourdomain.com {
    # SvelteKit
    reverse_proxy localhost:3000

    # PocketBase API and Admin
    handle /api* {
        reverse_proxy localhost:8090
    }

    handle /_/* {
        reverse_proxy localhost:8090
    }
}
```

## Process Management

### Using PM2

```bash
# Install PM2
npm install -g pm2

# Start PocketBase
pm2 start pb/pocketbase --name pocketbase -- serve --http=0.0.0.0:8090

# Start SvelteKit
pm2 start app/build/index.js --name sveltekit

# Save PM2 configuration
pm2 save

# Setup auto-restart on boot
pm2 startup
```

### Using systemd

Create `/etc/systemd/system/pocketbase.service`:

```ini
[Unit]
Description=PocketBase
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/testapp/pb
ExecStart=/var/www/testapp/pb/pocketbase serve --http=0.0.0.0:8090
Restart=always

[Install]
WantedBy=multi-user.target
```

Create `/etc/systemd/system/sveltekit.service`:

```ini
[Unit]
Description=SvelteKit App
After=network.target pocketbase.service

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/testapp/app
Environment=NODE_ENV=production
Environment=POCKETBASE_URL=http://localhost:8090
ExecStart=/usr/bin/node build
Restart=always

[Install]
WantedBy=multi-user.target
```

Enable and start:

```bash
sudo systemctl enable pocketbase sveltekit
sudo systemctl start pocketbase sveltekit
```

## Health Checks

### Application Health

```bash
# Check SvelteKit
curl http://localhost:3000

# Check PocketBase
curl http://localhost:8090/api/health
```

### Docker Health

```bash
docker ps
docker inspect testapp | grep Health
```

## Backup

### PocketBase Data

```bash
# Backup
tar -czf pb_data_backup_$(date +%Y%m%d).tar.gz pb/pb_data/

# Restore
tar -xzf pb_data_backup_YYYYMMDD.tar.gz -C pb/
```

### Automated Backups

Add to crontab:

```bash
# Daily backup at 2 AM
0 2 * * * cd /var/www/testapp && tar -czf /backups/pb_data_$(date +\%Y\%m\%d).tar.gz pb/pb_data/
```

## Monitoring

### Logs

```bash
# Docker logs
docker-compose logs -f

# PM2 logs
pm2 logs

# systemd logs
journalctl -u pocketbase -f
journalctl -u sveltekit -f
```

### Performance Monitoring

Consider using:

- New Relic
- Datadog
- Prometheus + Grafana
- PM2 monitoring

## Scaling

For high-traffic scenarios:

1. **Separate PocketBase and SvelteKit**: Run on different servers
2. **Load Balancer**: Use nginx or cloud load balancer for multiple SvelteKit instances
3. **CDN**: Serve static assets via CDN
4. **Database**: Consider PocketBase's SQLite limitations for high concurrency

## Security Checklist

- [ ] HTTPS enabled with valid SSL certificate
- [ ] Environment variables properly set
- [ ] PocketBase admin UI protected (/\_/)
- [ ] Regular backups configured
- [ ] Firewall rules configured
- [ ] Keep dependencies updated
- [ ] Monitor logs for suspicious activity
- [ ] Rate limiting enabled
- [ ] CORS properly configured

## Troubleshooting

### Port Already in Use

```bash
# Find process using port
lsof -i :3000
lsof -i :8090

# Kill process
kill -9 <PID>
```

### Database Locked

```bash
# Stop all services
docker-compose down
# or
pm2 stop all

# Remove lock file
rm pb/pb_data/data.db-wal
rm pb/pb_data/data.db-shm

# Restart
docker-compose up -d
```

### Build Errors

```bash
# Clear build cache
rm -rf app/.svelte-kit app/build

# Reinstall dependencies
cd app
rm -rf node_modules package-lock.json
npm install

# Rebuild
npm run build
```
