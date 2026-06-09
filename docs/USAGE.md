# USAGE — Infrastructure & Deployment Commands

## Prerequisites
- [Terraform](https://developer.hashicorp.com/terraform/install) >= 1.6
- [AWS CLI v2](https://docs.aws.amazon.com/cli/latest/userguide/install-cliv2.html) configured with `aws configure`
- [GitHub CLI](https://cli.github.com/) (`gh auth login`)

---

## Terraform

### First-time setup
```bash
cd terraform
terraform init
```

### Plan (preview changes without applying)
```bash
terraform plan -var="db_password=YOUR_DB_PASSWORD"
```

### Apply (provision / update infrastructure)
```bash
terraform apply -var="db_password=YOUR_DB_PASSWORD"
```

### Get outputs after apply
```bash
terraform output          # show all outputs
terraform output database_url   # show the DATABASE_URL connection string (sensitive)
```

### Destroy (tear down all AWS resources)
```bash
terraform destroy -var="db_password=YOUR_DB_PASSWORD"
```

> **Warning:** This deletes the RDS instance and all data. `skip_final_snapshot = true` means no backup is created.

---

## GitHub Actions (CI/CD)

Deploys run automatically on every push to `develop` or `main`.

### Trigger a manual redeploy without code changes
```bash
git commit --allow-empty -m "ci: trigger redeploy"
git push origin develop
```

### View latest run status
```bash
gh run list --branch develop --limit 5
```

### Watch a run live
```bash
gh run watch <run-id>
```

### Re-run failed jobs
```bash
gh run rerun <run-id> --failed
```

---

## AWS Lambda

### View live logs
```bash
aws logs tail "/aws/lambda/excuse-generator-api" --follow --region eu-central-1
```

### Check current environment variables on Lambda
```bash
aws lambda get-function-configuration \
  --function-name excuse-generator-api \
  --region eu-central-1 \
  --query "Environment.Variables"
```

### Invoke Lambda manually (health check)
```bash
aws lambda invoke \
  --function-name excuse-generator-api \
  --payload '{"rawPath":"/health","requestContext":{"http":{"method":"GET"}},"headers":{},"isBase64Encoded":false}' \
  --cli-binary-format raw-in-base64-out \
  --region eu-central-1 \
  /tmp/response.json && cat /tmp/response.json
```

---

## Local Development

### Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env        # then fill in your keys
uvicorn main:app --reload   # runs at http://localhost:8000
```

### Frontend
```bash
cd frontend-rfgf
npm install
npm run dev                 # runs at http://localhost:5173
```

### Run backend tests
```bash
cd backend
pytest -v
pytest --cov=. --cov-report=term-missing -v   # with coverage
```

### Full stack with Docker
```bash
docker-compose up --build
```

---

## Useful URLs

| Resource | URL |
|---|---|
| Production frontend | https://d11bygnckfqylt.cloudfront.net |
| API docs (Swagger) | https://d11bygnckfqylt.cloudfront.net/api/docs |
| GitHub Actions | https://github.com/MCCMDave/Projekt-5/actions |
