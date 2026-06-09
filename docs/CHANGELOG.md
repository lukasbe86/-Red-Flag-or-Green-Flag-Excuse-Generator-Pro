# CHANGELOG — Session 2026-06-09

## CI/CD Pipeline debugging and full deployment to AWS

---

### 1. Diagnosed missing GitHub Secrets (Deploy failure)
**Problem:** CI run `27207099737` failed with `Credentials could not be loaded from any providers`.
The secrets `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` were added to GitHub **after** the run had already started, so the deploy jobs had no credentials.

**Fix:** Re-ran the workflow after secrets were in place.

---

### 2. Fixed Secrets vs Variables mismatch
**Problem:** The workflow referenced `${{ vars.S3_BUCKET }}`, `${{ vars.CLOUDFRONT_ID }}`, and `${{ vars.LAMBDA_FUNCTION_NAME }}` (GitHub Variables), but they were stored as GitHub Secrets. The `vars.` context cannot read secrets.

**Fix:** Added the three values as GitHub **Variables** (Settings → Secrets and variables → Actions → Variables tab):
- `S3_BUCKET` = `excuse-generator-frontend`
- `CLOUDFRONT_ID` = `E2LT01ADOM7PUK`
- `LAMBDA_FUNCTION_NAME` = `excuse-generator-api`

---

### 3. Fixed invalid AWS IAM credentials (Security token invalid)
**Problem:** After re-running with the secrets set, both deploy jobs failed with `The security token included in the request is invalid`. The IAM access key or secret was incorrect.

**Fix:** Regenerated AWS IAM access keys and updated `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` in GitHub Secrets.

---

### 4. Fixed AWS CLI v2 JSON payload incompatibility
**File:** `.github/workflows/deploy.yml`

**Problem:** The Lambda health check step used `--payload '{"rawPath":...}'` without the `--cli-binary-format` flag. AWS CLI v2 treats `--payload` as base64-encoded by default, so raw JSON was garbled — Lambda received a first byte of `0xAD` (code 173) and rejected it with `InvalidRequestContentException`.

**Fix:** Added `--cli-binary-format raw-in-base64-out` to the `aws lambda invoke` command.

---

### 5. Fixed missing GEMINI_API_KEY env vars on Lambda
**File:** `.github/workflows/deploy.yml`

**Problem:** The workflow set `GEMINI_API_KEY` as a Lambda env var, but the backend (`core/config.py`) expects `GEMINI_API_KEY_PRIMARY` and `GEMINI_API_KEY_SECONDARY`. Lambda crashed on every cold start with `ValidationError: 2 validation errors for Settings — GEMINI_API_KEY_PRIMARY: Field required`.

**Fix:** Updated the workflow's "Update Lambda environment variables" step:
```yaml
GEMINI_API_KEY_PRIMARY=${{ secrets.GEMINI_API_KEY }},
GEMINI_API_KEY_SECONDARY=${{ secrets.GEMINI_API_KEY_SECONDARY }},
```

---

### 6. Added DATABASE_URL to Lambda environment variables
**File:** `.github/workflows/deploy.yml`

**Problem:** `DATABASE_URL` was never passed to Lambda, so the backend defaulted to `postgresql://user:password@localhost:5432/redflag` — which doesn't exist inside Lambda.

**Fix:** Added `DATABASE_URL=${{ secrets.DATABASE_URL }}` to the Lambda env vars block in the workflow.

---

### 7. Fixed hardcoded SECRET_KEY in auth router
**File:** `backend/routers/auth.py`

**Problem:** The JWT `SECRET_KEY` was hardcoded as `"SUPER_GEHEIMES_PROJEKT_SCHLUESSEL_DING"`. The `ALGORITHM` and `ACCESS_TOKEN_EXPIRE_MINUTES` were also hardcoded. The `SECRET_KEY` environment variable set on Lambda had zero effect on JWT signing.

**Fix:** Replaced hardcoded values with imports from `core.config.settings`:
```python
from core.config import settings
SECRET_KEY = settings.SECRET_KEY
ALGORITHM = settings.ALGORITHM
ACCESS_TOKEN_EXPIRE_MINUTES = settings.ACCESS_TOKEN_EXPIRE_MINUTES
```

---

### 8. Generated secure SECRET_KEY
Generated a cryptographically random 64-character hex SECRET_KEY and added it as a GitHub Secret:
```
81b57597fc9982ce055bad86f39ec347202d4a95e3a7fd5dfa0dc84225c313f9
```

---

### 9. Added RDS PostgreSQL to Terraform
**File:** `terraform/main.tf`

**Problem:** The app requires PostgreSQL for user accounts, analysis history, and excuse history. No database existed in the infrastructure.

**Added:**
- `aws_db_instance.postgres` — `db.t3.micro`, PostgreSQL 16, 20 GB encrypted storage, 7-day backups, `publicly_accessible = true`
- `aws_security_group.rds` — allows inbound port 5432
- `aws_db_subnet_group.rds` — uses default VPC subnets
- `output "database_url"` — prints the full connection string after `terraform apply`
- `variable "db_password"` — input variable for the master password

**Command used:**
```bash
terraform apply -var="db_password=YOUR_STRONG_PASSWORD"
```

---

### 10. Set RDS publicly_accessible = true
**File:** `terraform/main.tf`

**Problem:** Lambda runs outside the VPC. With `publicly_accessible = false`, Lambda could not reach the RDS instance, causing silent TCP timeouts on every DB operation.

**Fix:** Changed `publicly_accessible = false` → `publicly_accessible = true`.

---

### 11. Added .terraform.lock.hcl to .gitignore
**File:** `.gitignore`

Added `.terraform.lock.hcl` under the Terraform section to avoid committing provider lock files generated locally.

---

### 12. Added Mangum handler and fixed CORS
**File:** `backend/main.py`

**Problem:** Lambda requires an ASGI adapter entry point. `main.py` had no `handler` function, so every Lambda invocation failed with `Runtime.HandlerNotFound: Handler 'handler' missing on module 'main'`. Also, the CloudFront domain was missing from CORS `allow_origins`.

**Fix:**
- Added `from mangum import Mangum` and `handler = Mangum(app, lifespan="off")`
- Added `https://d11bygnckfqylt.cloudfront.net` to CORS origins
- Added `GET /health` endpoint

---

### 13. Fixed bcrypt 4.x incompatibility
**Files:** `backend/requirements.txt`, `backend/routers/auth.py`

**Problem:** `passlib 1.7.4` is incompatible with `bcrypt 4.x`. During Lambda startup, passlib's `detect_wrap_bug()` function called `_bcrypt.hashpw()` with a >72-byte password for detection purposes, which bcrypt 4.x rejects with `ValueError: password cannot be longer than 72 bytes`. Additionally, the `CryptContext` had an invalid `bcrypt__handle__backend="bcrypt"` parameter.

**Fix:**
- Pinned `bcrypt==3.2.2` in `requirements.txt`
- Removed `bcrypt__handle__backend="bcrypt"` from `CryptContext`

---

### 14. Downgraded Mangum to 0.17.0
**File:** `backend/requirements.txt`

**Problem:** Mangum 0.19.0 failed to detect the API Gateway HTTP API v2 event format and raised `RuntimeError: The adapter was unable to infer a handler to use for the event` on every request.

**Fix:** Downgraded to `mangum==0.17.0`, which has stable and proven API Gateway v2 support.

---

### 15. Increased Lambda timeout and memory
**Files:** `.github/workflows/deploy.yml`, `terraform/main.tf`

**Problem:** The default Lambda timeout of 3 seconds was too short for DB-backed API requests (cold start + DB connection + Gemini API call). All requests were silently timing out.

**Fix:** Set `timeout = 30` seconds and `memory_size = 256 MB` in both the workflow's configuration update step and the Terraform resource.

---

### 16. Created documentation
**Files:** `docs/TODO.md`, `docs/USAGE.md`, `docs/CHANGELOG.md`

- `TODO.md` — remaining steps to achieve full functionality
- `USAGE.md` — command reference for Terraform, GitHub Actions, Lambda, and local dev
- `CHANGELOG.md` — this file

---

### 17. Opened PR #10
Opened pull request from `develop` → `main` covering the full serverless CI/CD pipeline:

**PR:** https://github.com/MCCMDave/Projekt-5/pull/10

---

## Final state

| Component | Status |
|---|---|
| Frontend (CloudFront + S3) | ✅ Live at https://d11bygnckfqylt.cloudfront.net |
| Backend (Lambda + API Gateway) | ✅ Responding |
| Database (RDS PostgreSQL 16) | ✅ Connected, tables auto-created |
| User registration | ✅ Working |
| User login (JWT) | ✅ Working |
| Excuse Generator (Gemini AI) | ✅ Working |
| CI/CD pipeline | ✅ All 4 jobs green on every push to `develop` |
