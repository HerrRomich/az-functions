locals {
  eventhub_tags = merge(var.common_tags, {
    "resource" = "event-hub"
  })
  dev_principal_object_ids = toset(values(var.dev_principals))
}

resource "azurerm_eventhub_namespace" "fleet-sight" {
  name                = "evhns-fleet-sight-${var.resources_suffix}"
  location            = var.location
  resource_group_name = azurerm_resource_group.fleet_sight.name
  sku                 = "Basic"
  capacity            = 1

  tags = local.eventhub_tags
}

resource "azurerm_eventhub" "fleet-sight" {
  name              = "evh-fleet-sight"
  namespace_id      = azurerm_eventhub_namespace.fleet-sight.id
  partition_count   = 2
  message_retention = 1
}

resource "azurerm_role_assignment" "eventhub_receiver" {
  for_each             = local.dev_principal_object_ids
  scope                = azurerm_eventhub.fleet-sight.id
  role_definition_name = "Azure Event Hubs Data Receiver"
  principal_id         = each.value
}

resource "azurerm_role_assignment" "eventhub_sender" {
  for_each             = local.dev_principal_object_ids
  scope                = azurerm_eventhub.fleet-sight.id
  role_definition_name = "Azure Event Hubs Data Sender"
  principal_id         = each.value
}

resource "azurerm_eventhub_authorization_rule" "fleet-sight" {
  name                = "evh-auth-fleet-sight"
  namespace_name      = azurerm_eventhub_namespace.fleet-sight.name
  eventhub_name       = azurerm_eventhub.fleet-sight.name
  resource_group_name = azurerm_resource_group.fleet_sight.name

  listen = true
  send   = true
  manage = false
}
