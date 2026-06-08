# ── IAM Role für Lambda ────────────────────────────────────────────────────────

resource "aws_iam_role" "lambda_exec" {
  name = "${var.app_name}-lambda-role-${var.environment}"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect    = "Allow"
        Action    = "sts:AssumeRole"
        Principal = { Service = "lambda.amazonaws.com" }
      }
    ]
  })

  tags = { App = var.app_name, Env = var.environment }
}

# Basis-Policy: CloudWatch Logs schreiben
resource "aws_iam_role_policy_attachment" "lambda_basic" {
  role       = aws_iam_role.lambda_exec.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

# ── Lambda Function ────────────────────────────────────────────────────────────

resource "aws_lambda_function" "api" {
  function_name = "${var.app_name}-api-${var.environment}"
  role          = aws_iam_role.lambda_exec.arn
  runtime       = "python3.12"
  handler       = "main.handler"
  timeout       = 30
  memory_size   = 256

  # Placeholder-ZIP – GitHub Actions überschreibt diesen beim ersten Deploy.
  # Erstelle initial: echo "placeholder" > placeholder.py && zip placeholder.zip placeholder.py
  filename         = "${path.module}/placeholder.zip"
  source_code_hash = filebase64sha256("${path.module}/placeholder.zip")

  environment {
    variables = {
      ENVIRONMENT = var.environment
    }
  }

  tags = { App = var.app_name, Env = var.environment }
}

# Erlaubnis: API Gateway darf Lambda aufrufen
resource "aws_lambda_permission" "apigw" {
  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.http.execution_arn}/*/*"
}
