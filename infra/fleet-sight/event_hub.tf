locals {
  eventhub_tags = merge(var.common_tags, {
    "resource" = "event-hub"
  })
  eventhub_assignment_principal_ids = merge(
    { for principal_id in values(var.dev_principals) : principal_id => principal_id },
    { console_backend = azurerm_windows_function_app.console_backend.identity[0].principal_id }
  )
}

resource "azurerm_eventhub_namespace" "fleet_sight" {
  name                = "evhns-fleet-sight-${var.resources_suffix}"
  location            = var.location
  resource_group_name = azurerm_resource_group.fleet_sight.name
  sku                 = "Basic"
  capacity            = 1

  tags = local.eventhub_tags
}

resource "azurerm_eventhub" "fleet_sight" {
  name              = "evh-fleet-sight"
  namespace_id      = azurerm_eventhub_namespace.fleet_sight.id
  partition_count   = 2
  message_retention = 1
}

resource "azurerm_role_assignment" "eventhub_receiver" {
  for_each             = local.eventhub_assignment_principal_ids
  scope                = azurerm_eventhub.fleet_sight.id
  role_definition_name = "Azure Event Hubs Data Receiver"
  principal_id         = each.value
}

resource "azurerm_role_assignment" "eventhub_sender" {
  for_each             = local.eventhub_assignment_principal_ids
  scope                = azurerm_eventhub.fleet_sight.id
  role_definition_name = "Azure Event Hubs Data Sender"
  principal_id         = each.value
}

resource "azurerm_eventhub_authorization_rule" "fleet_sight" {
  name                = "evh-auth-fleet-sight"
  namespace_name      = azurerm_eventhub_namespace.fleet_sight.name
  eventhub_name       = azurerm_eventhub.fleet_sight.name
  resource_group_name = azurerm_resource_group.fleet_sight.name

  listen = true
  send   = true
  manage = false
}
