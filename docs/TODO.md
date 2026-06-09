# TODO — Remaining Steps for Full Functionality

## 1. Apply Terraform RDS fix
The RDS instance must be set to `publicly_accessible = true` so Lambda can reach it.

```bash
cd terraform
terraform apply -var="db_password=YOUR_STRONG_PASSWORD"
```

> Takes ~2–3 minutes. No data loss — only modifies the network access flag.

---

## 2. Verify all GitHub Secrets are set
Go to **GitHub → Settings → Secrets and variables → Actions** and confirm:

| Secret | Description |
|---|---|
| `AWS_ACCESS_KEY_ID` | IAM user access key |
| `AWS_SECRET_ACCESS_KEY` | IAM user secret key |
| `GEMINI_API_KEY` | Primary Google Gemini API key |
| `GEMINI_API_KEY_SECONDARY` | Secondary Google Gemini API key (fallback) |
| `SECRET_KEY` | JWT signing secret (min 32 chars) |
| `DATABASE_URL` | Full PostgreSQL connection string from `terraform output database_url` |

---

## 3. Trigger a fresh deploy
After secrets and Terraform apply are done, push to `develop` to deploy all changes:

```bash
git commit --allow-empty -m "ci: trigger redeploy"
git push origin develop
```

---

## 4. Verify the application is running
Once the deploy succeeds, test the health endpoint via API Gateway directly
or check Lambda logs:

```bash
aws logs tail "/aws/lambda/excuse-generator-api" --follow --region eu-central-1
```

Expected: Lambda starts without `ValidationError` or `OperationalError`.

---

## 5. Node.js 24 migration (before September 2026)
GitHub Actions will remove Node.js 20 runners on **September 16, 2026**.
The following actions need to be bumped to versions that support Node.js 24:

- `actions/checkout@v4` → `@v5`
- `actions/setup-python@v5` → `@v6`
- `actions/setup-node@v4` → `@v5`
- `aws-actions/configure-aws-credentials@v4` → latest

---

## 6. Known open items
- `/health` endpoint is not routed through CloudFront (it is not under `/api/*`).
  Either move it to `/api/health` in `main.py`, or add a dedicated CloudFront behavior for `/health`.
- RDS is publicly accessible — acceptable for a project/demo environment.
  For production, move Lambda into the VPC and set `publicly_accessible = false`.
