variable "aws_region" {
  description = "AWS-Region für alle Ressourcen"
  type        = string
  default     = "eu-central-1"
}

variable "app_name" {
  description = "Red Flag or Green Flag? & Excuse Generator Pro"
  type        = string
  default     = "Excuse Generator Pro"
}

variable "environment" {
  description = "Deployment-Umgebung (prod, staging, dev)"
  type        = string
  default     = "prod"
}
