# ── API Gateway v2 (HTTP API) ─────────────────────────────────────────────────

resource "aws_apigatewayv2_api" "http" {
  name          = "${var.app_name}-api-${var.environment}"
  protocol_type = "HTTP"
  description   = "HTTP API für ${var.app_name} Backend"

  cors_configuration {
    allow_headers = ["Content-Type", "Authorization", "X-Requested-With"]
    allow_methods = ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"]
    allow_origins = [
      "https://${aws_cloudfront_distribution.cdn.domain_name}"
    ]
    max_age = 300
  }

  tags = { App = var.app_name, Env = var.environment }
}

# Integration: API GW → Lambda (AWS_PROXY, Payload Format 2.0)
resource "aws_apigatewayv2_integration" "lambda" {
  api_id                 = aws_apigatewayv2_api.http.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.api.invoke_arn
  payload_format_version = "2.0"
}

# Route: alle /api/* Pfade → Lambda
resource "aws_apigatewayv2_route" "api_proxy" {
  api_id    = aws_apigatewayv2_api.http.id
  route_key = "ANY /api/{proxy+}"
  target    = "integrations/${aws_apigatewayv2_integration.lambda.id}"
}

# $default Stage mit Auto-Deploy
resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.http.id
  name        = "$default"
  auto_deploy = true

  access_log_settings {
    destination_arn = aws_cloudwatch_log_group.api_gw.arn
  }
}

# CloudWatch Log Group für API Gateway
resource "aws_cloudwatch_log_group" "api_gw" {
  name              = "/aws/apigateway/${var.app_name}-${var.environment}"
  retention_in_days = 14
}
