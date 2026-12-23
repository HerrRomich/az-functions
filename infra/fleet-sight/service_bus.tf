resource "azurerm_servicebus_namespace" "fleet_sight" {
  name                = "sbns-fleet-sight-${var.resources_suffix}"
  location            = var.location
  resource_group_name = azurerm_resource_group.fleet_sight.name
  sku                 = "Standard"
}

resource "azurerm_servicebus_queue" "fleet_sight" {
  name         = "sbq-fleet-sight"
  namespace_id = azurerm_servicebus_namespace.fleet_sight.id
}

resource "azurerm_role_assignment" "fleet_sight_servicebus_sender" {
  scope                = azurerm_servicebus_namespace.fleet_sight.id
  role_definition_name = "Azure Service Bus Data Sender"
  principal_id         = azurerm_windows_function_app.console_backend.identity[0].principal_id
}

resource "azurerm_role_assignment" "fleet_sight_servicebus_receiver" {
  scope                = azurerm_servicebus_namespace.fleet_sight.id
  role_definition_name = "Azure Service Bus Data Receiver"
  principal_id         = azurerm_windows_function_app.console_backend.identity[0].principal_id
}

resource "azurerm_servicebus_topic" "fleet_sight" {
  name         = "sbt-fleet-sight"
  namespace_id = azurerm_servicebus_namespace.fleet_sight.id
}

resource "azurerm_servicebus_subscription" "fleet_sight" {
  name               = "sbs-fleet-sight"
  topic_id           = azurerm_servicebus_topic.fleet_sight.id
  max_delivery_count = 10
}
