terraform {
  required_version = ">= 1.6"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Remote State: einmalig manuell anlegen:
  #   aws s3 mb s3://myapp-terraform-state --region eu-central-1
  #   aws s3api put-bucket-versioning \
  #     --bucket myapp-terraform-state \
  #     --versioning-configuration Status=Enabled
  backend "s3" {
    bucket  = "myapp-terraform-state"
    key     = "prod/terraform.tfstate"
    region  = "eu-central-1"
    encrypt = true
  }
}

provider "aws" {
  region = var.aws_region
}

# Zweiter Provider für us-east-1 (CloudFront ACM-Zertifikate müssen dort liegen)
provider "aws" {
  alias  = "us_east_1"
  region = "us-east-1"
}
