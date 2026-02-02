# Threat Model

## Application Overview

**Application Name**: TestApp  
**Type**: Web application  
**Stack**: SvelteKit + PocketBase  
**Authentication**: Email/password with optional 2FA  
**Deployment**: Production deployment assumed with HTTPS

## Assets

### Critical Assets

1. **User Credentials**
   - Email addresses
   - Hashed passwords
   - 2FA secrets
   - Session tokens
2. **User Data**
   - Personal information
   - Account settings
   - Activity history
3. **Application Secrets**
   - PocketBase encryption key
   - Environment variables
   - API tokens

### Data Classification

- **Confidential**: Passwords, 2FA secrets, session tokens
- **Private**: User emails, personal data, audit logs
- **Public**: Application code, documentation

## Trust Boundaries

```
┌──────────────────────────────────────────┐
│        Internet (Untrusted)              │
└────────────────┬─────────────────────────┘
                 │
                 │ HTTPS
                 ▼
┌──────────────────────────────────────────┐
│     SvelteKit Server (Semi-Trusted)      │
│  - Form validation                       │
│  - Rate limiting                         │
│  - Session management                    │
└────────────────┬─────────────────────────┘
                 │
                 │ Local/HTTP
                 ▼
┌──────────────────────────────────────────┐
│      PocketBase (Trusted)                │
│  - Password hashing                      │
│  - Data storage                          │
│  - Token generation                      │
└──────────────────────────────────────────┘
```

## Threat Actors

### 1. External Attackers

**Motivation**: Data theft, service disruption, financial gain  
**Capabilities**: Network access, automated tools, social engineering  
**Access Level**: Public internet access to application

### 2. Malicious Insiders

**Motivation**: Data theft, sabotage  
**Capabilities**: Code access, infrastructure access  
**Access Level**: Development/deployment systems

### 3. Opportunistic Attackers

**Motivation**: Easy targets, credentials  
**Capabilities**: Basic attack tools, credential stuffing  
**Access Level**: Public internet access

## Threats (STRIDE Analysis)

### Spoofing Identity

#### T1: Credential Theft via Phishing

- **Impact**: HIGH - Full account access
- **Likelihood**: MEDIUM
- **Mitigations**:
  - Email verification
  - 2FA (optional)
  - Password strength requirements
  - User education

#### T2: Session Hijacking

- **Impact**: HIGH - Unauthorized access
- **Likelihood**: LOW
- **Mitigations**:
  - httpOnly cookies
  - Secure flag in production
  - SameSite cookie attribute
  - HTTPS enforcement

#### T3: Token Forgery

- **Impact**: HIGH - Bypass authentication
- **Likelihood**: LOW
- **Mitigations**:
  - PocketBase token signing
  - Token expiration
  - Automatic token refresh

### Tampering

#### T4: Man-in-the-Middle (MITM) Attack

- **Impact**: HIGH - Data interception/modification
- **Likelihood**: LOW (with HTTPS)
- **Mitigations**:
  - HTTPS/TLS encryption
  - HSTS header
  - Certificate pinning (future)

#### T5: SQL Injection

- **Impact**: HIGH - Database compromise
- **Likelihood**: VERY LOW
- **Mitigations**:
  - PocketBase ORM prevents direct SQL
  - Parameterized queries
  - Input validation

#### T6: Input Validation Bypass

- **Impact**: MEDIUM - Data corruption
- **Likelihood**: LOW
- **Mitigations**:
  - Client-side validation (Zod)
  - Server-side validation (Zod)
  - Svelte auto-escaping
  - CSP headers

### Repudiation

#### T7: Audit Log Tampering

- **Impact**: MEDIUM - Cannot prove actions
- **Likelihood**: LOW
- **Mitigations**:
  - Server-side logging only
  - Immutable log entries
  - Future: External logging service

#### T8: Action Denial

- **Impact**: LOW - User denies actions
- **Likelihood**: MEDIUM
- **Mitigations**:
  - Comprehensive audit logging
  - IP address tracking
  - Timestamp recording

### Information Disclosure

#### T9: Error Message Leakage

- **Impact**: MEDIUM - System information exposed
- **Likelihood**: LOW
- **Mitigations**:
  - Sanitized error messages
  - Production logging disabled
  - Generic user-facing errors

#### T10: XSS (Cross-Site Scripting)

- **Impact**: HIGH - Session theft, data theft
- **Likelihood**: LOW
- **Mitigations**:
  - Svelte auto-escaping
  - CSP headers
  - No `{@html}` usage
  - Input validation

#### T11: Sensitive Data in Logs

- **Impact**: HIGH - Credential exposure
- **Likelihood**: VERY LOW
- **Mitigations**:
  - Environment-based logging
  - No sensitive data logged
  - Debug logs only in development

### Denial of Service

#### T12: Brute Force Attack

- **Impact**: MEDIUM - Account lockout, service degradation
- **Likelihood**: HIGH
- **Mitigations**:
  - Rate limiting (5 attempts / 15 min)
  - Account lockout (5 failed attempts)
  - Exponential backoff
  - Future: CAPTCHA

#### T13: Resource Exhaustion

- **Impact**: MEDIUM - Service unavailable
- **Likelihood**: MEDIUM
- **Mitigations**:
  - Rate limiting
  - In-memory cleanup
  - Future: Load balancing, auto-scaling

#### T14: Email Bombing

- **Impact**: LOW - Email service abuse
- **Likelihood**: MEDIUM
- **Mitigations**:
  - Rate limiting on email endpoints
  - Email service limits
  - Future: Email provider anti-abuse features

### Elevation of Privilege

#### T15: Privilege Escalation

- **Impact**: HIGH - Admin access gained
- **Likelihood**: LOW
- **Mitigations**:
  - PocketBase role-based access
  - Server-side authorization checks
  - No client-side privilege checks

#### T16: CSRF (Cross-Site Request Forgery)

- **Impact**: MEDIUM - Unauthorized actions
- **Likelihood**: LOW
- **Mitigations**:
  - SvelteKit built-in CSRF protection
  - SameSite cookies
  - Same-origin policy
  - Future: CSRF tokens for API

## Risk Matrix

```
Impact →       Low         Medium        High
             ┌───────────┬───────────┬───────────┐
High         │           │    T14    │    T12    │
Likelihood   ├───────────┼───────────┼───────────┤
Medium       │           │  T6, T13  │  T1, T8   │
             ├───────────┼───────────┼───────────┤
Low          │  T7, T11  │  T9, T16  │T2,T3,T4,T5│
             │           │           │  T10, T15 │
             └───────────┴───────────┴───────────┘
```

## Attack Scenarios

### Scenario 1: Credential Stuffing Attack

1. Attacker obtains leaked credentials from other breaches
2. Automated tool attempts logins with credential list
3. **Mitigation**: Rate limiting blocks after 5 attempts
4. **Mitigation**: Account lockout prevents further attempts
5. **Mitigation**: Audit log records all attempts
6. **Result**: Attack detected and blocked

### Scenario 2: Session Hijacking Attempt

1. Attacker intercepts network traffic
2. Attempts to steal session cookie
3. **Mitigation**: HTTPS encrypts traffic
4. **Mitigation**: httpOnly cookie prevents JavaScript access
5. **Mitigation**: Secure flag prevents non-HTTPS transmission
6. **Result**: Cookie cannot be intercepted or accessed

### Scenario 3: XSS Attack via User Input

1. Attacker submits malicious script in form field
2. Attempts to execute in other users' browsers
3. **Mitigation**: Svelte auto-escapes all template variables
4. **Mitigation**: CSP blocks inline scripts
5. **Mitigation**: Input validation rejects suspicious patterns
6. **Result**: Script rendered as text, not executed

## Security Controls

### Preventive Controls

- Input validation (client + server)
- Authentication required for protected routes
- Password strength requirements
- Rate limiting
- HTTPS/TLS encryption
- Security headers (CSP, HSTS, etc.)
- Account lockout

### Detective Controls

- Audit logging
- Failed login attempt tracking
- Rate limit violation logging
- Future: Anomaly detection
- Future: Security monitoring

### Corrective Controls

- Account lockout (temporary)
- Password reset flow
- Session invalidation
- Rate limit reset on success

## Residual Risks

### Accepted Risks

1. **Email Enumeration**: Partially mitigated but not eliminated
2. **In-Memory Storage**: Single-server limitation
3. **2FA Optional**: User choice, not enforced
4. **Basic TOTP**: Simplified implementation

### Future Mitigations

1. Implement Redis for distributed rate limiting
2. Add CAPTCHA for repeated failures
3. Implement device fingerprinting
4. Add anomaly detection
5. Enforce 2FA for sensitive accounts
6. Implement proper TOTP with otplib

## Compliance

### OWASP Top 10 (2021) Coverage

- ✅ A01: Broken Access Control - Protected routes, auth checks
- ✅ A02: Cryptographic Failures - HTTPS, password hashing
- ✅ A03: Injection - Input validation, parameterized queries
- ✅ A04: Insecure Design - Threat modeling, security controls
- ✅ A05: Security Misconfiguration - Security headers, secure defaults
- ✅ A06: Vulnerable Components - Dependency auditing
- ✅ A07: Auth Failures - Strong auth, rate limiting, lockout
- ✅ A08: Integrity Failures - CSP, SRI (future)
- ✅ A09: Logging Failures - Audit logging
- ✅ A10: SSRF - Not applicable (no external requests)

## Review and Updates

**Last Review**: 2026-02-02  
**Next Review**: 2026-05-02  
**Review Frequency**: Quarterly or after major changes

---

**Document Owner**: Security Team  
**Stakeholders**: Development Team, Operations Team
