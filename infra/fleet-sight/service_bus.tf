locals {
  servicebus_tags = merge(var.common_tags, {
    "resource" = "service-bus"
  })
  servicebus_assignment_principal_ids = merge(
    { for principal_id in values(var.dev_principals) : principal_id => principal_id },
    { console_backend = azurerm_windows_function_app.console_backend.identity[0].principal_id }
  )
}

resource "azurerm_servicebus_namespace" "fleet_sight" {
  name                = "sbns-fleet-sight-${var.resources_suffix}"
  location            = var.location
  resource_group_name = azurerm_resource_group.fleet_sight.name
  sku                 = "Standard"

  tags = local.servicebus_tags
}

resource "azurerm_servicebus_queue" "fleet_sight" {
  name         = "sbq-fleet-sight"
  namespace_id = azurerm_servicebus_namespace.fleet_sight.id
}

resource "azurerm_servicebus_queue_authorization_rule" "fleet_sight" {
  name     = "sbq-auth-fleet-sight"
  queue_id = azurerm_servicebus_queue.fleet_sight.id

  listen = true
  send   = true
  manage = false
}

resource "azurerm_role_assignment" "fleet_sight_servicebus_sender" {
  for_each             = local.servicebus_assignment_principal_ids
  scope                = azurerm_servicebus_namespace.fleet_sight.id
  role_definition_name = "Azure Service Bus Data Sender"
  principal_id         = each.value
}

resource "azurerm_role_assignment" "fleet_sight_servicebus_receiver" {
  for_each             = local.servicebus_assignment_principal_ids
  scope                = azurerm_servicebus_namespace.fleet_sight.id
  role_definition_name = "Azure Service Bus Data Receiver"
  principal_id         = each.value
}

resource "azurerm_servicebus_topic" "fleet_sight" {
  name         = "sbt-fleet-sight"
  namespace_id = azurerm_servicebus_namespace.fleet_sight.id
}

resource "azurerm_servicebus_topic_authorization_rule" "fleet_sight" {
  name     = "sbt-auth-fleet-sight"
  topic_id = azurerm_servicebus_topic.fleet_sight.id

  listen = true
  send   = true
  manage = false
}

resource "azurerm_servicebus_subscription" "fleet_sight" {
  name               = "sbs-fleet-sight"
  topic_id           = azurerm_servicebus_topic.fleet_sight.id
  max_delivery_count = 10
}
