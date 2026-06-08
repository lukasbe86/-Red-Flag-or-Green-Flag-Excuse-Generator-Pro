output "cloudfront_domain" {
  description = "CloudFront Domain – deine App-URL"
  value       = "https://${aws_cloudfront_distribution.cdn.domain_name}"
}

output "cloudfront_distribution_id" {
  description = "CloudFront Distribution ID (für GitHub Secret CF_DISTRIBUTION_ID)"
  value       = aws_cloudfront_distribution.cdn.id
}

output "s3_bucket_name" {
  description = "S3 Bucket Name (für GitHub Secret S3_BUCKET)"
  value       = aws_s3_bucket.frontend.bucket
}

output "lambda_function_name" {
  description = "Lambda Function Name (für GitHub Secret LAMBDA_FUNCTION_NAME)"
  value       = aws_lambda_function.api.function_name
}

output "api_endpoint" {
  description = "Direkter API Gateway Endpoint (intern, ohne CloudFront)"
  value       = aws_apigatewayv2_api.http.api_endpoint
}
