# Notoofly Auth Starter

A comprehensive authentication starter kit with pre-configured Docker environment, email templates, and mock data for rapid development.

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose
- Git

### Setup

```bash
# Clone the starter repository
git clone <repository-url> my-auth-app
cd my-auth-app

# Copy environment configuration
cp .env.example .env

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f
```

### Access Points

After starting the services:

| Service | URL | Description |
|---------|-----|-------------|
| Auth API | http://localhost:5000 | Authentication endpoints |
| Admin Panel | http://localhost:5001 | User management interface |
| Database | localhost:5432 | PostgreSQL database |
| Redis | localhost:6379 | Caching and sessions |

## ⚙️ Configuration Guide

### Environment Variables (.env)

Copy `.env.example` to `.env` and configure the following:

#### Database Configuration
```bash
DATABASE_URL=postgresql://postgres:postgres123@localhost:5432/notoofly?schema=public
```

#### Security & Authentication
```bash
# Multi-Factor Authentication
MFA_BACKUP_CODES_LENGTH=13
SUPER_ADMIN_MFA_ENABLE=true
SUPER_ADMIN_EMAIL=admin@notoofly.com
SUPER_ADMIN_PASSWORD="your-secure-password"
```

#### Email Configuration
```bash
# Email Provider (resend or smtp)
EMAIL_PROVIDER=resend
RESEND_API_KEY=your-resend-api-key

# SMTP Configuration (alternative to resend)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=no-reply@notoofly.com
SMTP_PASS=your-app-password
SMTP_FROM_NAME=Notoofly Auth Service
SMTP_FROM_EMAIL=no-reply@notoofly.com
```

#### Cache & Storage
```bash
REDIS_URL=redis://:redis123@localhost:6379
```

#### Application Settings
```bash
API_VERSION=1
DOMAIN=localhost
MULTI_DEVICE=none
LICENSE_KEY=your-license-key
```

#### Monitoring & Observability
```bash
OTEL_URL=http://localhost:4318/v1/traces
OTEL_SERVICE_NAME=notoofly-auth
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
OTEL_TRACES_EXPORTER=otlp
ALLOWED_ORIGIN=localhost,localhost:3001
```

### Application Configuration (configs/app.yml)

The main application configuration file contains:

#### Session Management
```yaml
session:
  refreshTokenDuration: 14h
  accessTokenDuration: 15m
  preAuthTokenDuration: 5m
```

#### URL Configuration
```yaml
urls:
  authUrl: http://localhost:5000          # Auth server URL
  appDomain: localhost:8000              # Your application domain
  verifyAccountUrl: http://localhost:5000 # Account verification URL
```

#### Email Settings
```yaml
email:
  from:
    login-notify: no-reply@notoofly.com
    otp: no-reply@notoofly.com
    verify-account: no-reply@notoofly.com
    password-reset: no-reply@notoofly.com
  security:
    attempts: 3          # Max login attempts
    delayMs: 5000       # Delay between attempts
```

#### Company Information
```yaml
company:
  name: notoofly
  logoUrl: https://cdn.notoofly.com/logo.png
  supportEmail: support@notoofly.com
  foundedYear: 2024
```

#### Rate Limiting
```yaml
rateLimit:
  public:
    max: 100
    windowSeconds: 60
  authenticated:
    max: 200
    windowSeconds: 60
  sensitive:
    max: 5
    windowSeconds: 60
```

#### Cache Configuration
```yaml
cache:
  ttl:
    apiSeconds: 300      # API cache TTL
    userSeconds: 1800    # User cache TTL
```

## 📧 Email Templates

The system uses Handlebars templates for email generation. Templates are located in the `template/` directory:

### Template Structure
```
template/
├── layout/
│   └── main.hbs              # Main email layout
├── partials/
│   ├── header.hbs            # Email header
│   └── footer.hbs            # Email footer
├── subjects/                 # Email subjects
│   ├── verify-account.hbs
│   ├── otp.hbs
│   ├── password-reset.hbs
│   └── login-notify.hbs
├── views/                    # HTML email bodies
│   ├── verify-account.hbs
│   ├── otp.hbs
│   ├── password-reset.hbs
│   └── login-notify.hbs
└── texts/                    # Plain text versions
    ├── verify-account.txt
    ├── otp.txt
    ├── password-reset.txt
    └── login-notify.txt
```

### EmailContext Interface

The email templates receive the following context object:

```typescript
interface EmailContext {
  user: {
    name: string;           // User's full name
    email: string;          // User's email address
    isVIP?: boolean;        // VIP status (optional)
  };
  action: {
    code?: string;          // OTP code (for OTP emails)
    token?: string;         // Verification token (for link verification)
    url?: string;           // Base URL of the application
    device?: string;        // Device information (for login notifications)
    ip?: string;            // IP address (for login notifications)
    location?: string;      // Login location (for login notifications)
    preAuthToken?: string;  // Pre-authentication token
  };
  company: {
    name: string;           // Company name (from app.yml)
    supportEmail: string;   // Support email (from app.yml)
    logoUrl: string;        // Company logo URL (from app.yml)
    foundedYear: number;    // Company founding year (from app.yml)
  };
  meta?: {
    subject?: string;       // Email subject (optional override)
    previewText: string;   // Preview text for mobile notifications
  };
}
```

### Template Variables

#### User Variables
- `{{user.name}}` - User's full name
- `{{user.email}}` - User's email address
- `{{user.isVIP}}` - User's VIP status (if applicable)

#### Action Variables
- `{{action.code}}` - One-time password code
- `{{action.token}}` - Verification token for links
- `{{action.url}}` - Application base URL
- `{{action.device}}` - Device type/name
- `{{action.ip}}` - IP address
- `{{action.location}}` - Geographic location
- `{{action.preAuthToken}}` - Pre-authentication token

#### Company Variables
- `{{company.name}}` - Company name ("notoofly")
- `{{company.supportEmail}}` - Support email address
- `{{company.logoUrl}}` - Company logo URL
- `{{company.foundedYear}}` - Company founding year

#### Meta Variables
- `{{meta.subject}}` - Custom email subject
- `{{meta.previewText}}` - Mobile notification preview text

### Customizing Templates

#### Modifying Email Subjects
Edit files in `template/subjects/`:
```handlebars
{{action.code}} is your verification code for Notoofly
```

#### Modifying HTML Templates
Edit files in `template/views/`:
```handlebars
<h2>Welcome to {{company.name}}!</h2>
<p>Hi {{user.name}}, please click the button below to verify your email address:</p>
<div style="text-align: center; margin: 30px 0;">
    <a href="{{action.url}}/v1/verify?token={{action.token}}" class="btn">Verify My Account</a>
</div>
```

#### Modifying Text Templates
Edit files in `template/texts/`:
```handlebars
Welcome to {{company.name}}!

Please verify your account by clicking the link below:
{{action.url}}/verify?token={{action.token}}

Thank you,
{{company.name}} Team
```

## 🔧 Custom Configuration

### Adding Custom Email Templates

1. Create new template files in the appropriate directories
2. Update the email service to use your new templates
3. Test with the provided context variables

### Modifying Company Information

Edit `configs/app.yml`:
```yaml
company:
  name: your-company-name
  logoUrl: https://your-domain.com/logo.png
  supportEmail: support@your-domain.com
  foundedYear: 2024
```

### Custom Rate Limiting

Adjust rate limits in `configs/app.yml`:
```yaml
rateLimit:
  public:
    max: 150          # Increase for public endpoints
    windowSeconds: 60
  sensitive:
    max: 3            # Stricter for sensitive operations
    windowSeconds: 300
```

## 🐳 Docker Services

### Service Overview

1. **postgres**: PostgreSQL database (port 5432)
2. **pgbouncer**: Connection pooler (port 6432)
3. **redis**: Redis cache (port 6379)
4. **app**: Main auth application (ports 5000, 5001)
5. **email**: Email service (uses same image as app)

### Volume Mounts

- `./configs:/etc/notoofly-auth/configs:ro` - Configuration files
- `./secrets:/run/secrets:ro` - Secret files
- `./template:/etc/notoofly-auth/template:ro` - Email templates

### Common Docker Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Rebuild services
docker-compose up -d --build

# Access specific service
docker-compose exec app bash
docker-compose exec postgres psql -U postgres -d notoofly
```

## 🧪 Testing

### Test Authentication Endpoints

```bash
# Health check
curl http://localhost:5000/health

# Register user
curl -X POST http://localhost:5000/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'

# Sign in
curl -X POST http://localhost:5000/v1/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'
```

### Test Email Templates

The system will send emails using the configured provider. Check the provider's logs or use a service like Mailtrap for development testing.

## 📝 Development Notes

- All configuration changes require restarting the Docker services
- Email templates are hot-reloaded when the container is restarted
- Database migrations are handled automatically on startup
- Redis is used for session storage and caching
- The system supports both Resend and SMTP email providers

## 🛠️ Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check if PostgreSQL is running: `docker-compose ps`
   - Verify DATABASE_URL in .env file

2. **Email Not Sending**
   - Verify email provider configuration
   - Check API keys and credentials
   - Ensure email templates are valid Handlebars syntax

3. **Rate Limiting Issues**
   - Adjust rate limits in configs/app.yml
   - Check Redis connection for distributed rate limiting

4. **Template Rendering Errors**
   - Validate Handlebars syntax
   - Check for missing variables in context
   - Review template file permissions

### Logs

```bash
# View application logs
docker-compose logs -f app

# View database logs
docker-compose logs -f postgres

# View email service logs
docker-compose logs -f email
```

## 📚 Additional Resources

- [API Documentation](../notoofly-auth-docs/docs/api/)
- [Configuration Guide](../notoofly-auth-docs/docs/guide/configuration.md)
- [Security Best Practices](../notoofly-auth-docs/docs/guide/security/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

Proprietary – Read Only. See LICENSE file for details.
