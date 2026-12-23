terraform {
  required_version = ">= 1.0.0" # Ensure that the Terraform version is 1.0.0 or higher

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "5.3.0"
    }
    azuread = {
      source  = "hashicorp/azuread"
      version = "3.9.0"
    }
    postgresql = {
      source  = "cyrilgdn/postgresql"
      version = "1.27.0"
    }
    curl = {
      source  = "anschoewe/curl"
      version = "1.0.2"
    }
    azapi = {
      source  = "Azure/azapi"
      version = "=2.12.0"
    }
  }
}

provider "azurerm" {
  resource_provider_registrations = "none"
  features {}
  subscription_id = var.subscription_id
  client_id       = var.client_id
  tenant_id       = var.tenant_id
  client_secret   = var.client_secret
}

provider "azuread" {
  client_id     = var.client_id
  tenant_id     = var.tenant_id
  client_secret = var.client_secret
}

provider "curl" {}

data "curl" "local_ip" {
  http_method = "GET"
  uri         = "https://api.ipify.org?format=json"
}

locals {
  amr_location = coalesce(var.amr_location, var.location)
  dev_ip_addresses = merge(var.dev_ip_addresses, {
    "local" = jsondecode(data.curl.local_ip.response).ip
  })
  pg_connection_string = "postgresql://${postgresql_role.fleet_sight_role.name}:${var.postgresql_fleet_sight_password}@${azurerm_postgresql_flexible_server.pg.fqdn}:5432/${azurerm_postgresql_flexible_server_database.fleet_sight.name}?sslmode=require"
}

resource "azurerm_resource_group" "fleet_sight" {
  location = var.location
  name     = var.resource_group

  tags = var.common_tags
}

resource "azurerm_virtual_network" "vnet" {
  name                = "vnet-fleet-sight-${var.resources_suffix}"
  location            = var.location
  resource_group_name = azurerm_resource_group.fleet_sight.name
  address_space       = ["10.10.0.0/16"]

  tags       = var.common_tags
  depends_on = [azurerm_resource_group.fleet_sight]
}

resource "azurerm_log_analytics_workspace" "insights_workspace" {
  name                = "la-fleet-sight-${var.resources_suffix}"
  resource_group_name = azurerm_resource_group.fleet_sight.name
  location            = var.location

  tags = var.common_tags
}

resource "azurerm_application_insights" "insights" {
  name                = "ai-fleet_sight-${var.resources_suffix}"
  resource_group_name = azurerm_resource_group.fleet_sight.name
  location            = var.location
  workspace_id        = azurerm_log_analytics_workspace.insights_workspace.id
  application_type    = "web"

  tags = var.common_tags
}
