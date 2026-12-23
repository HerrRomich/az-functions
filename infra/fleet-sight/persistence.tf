resource "postgresql_role" "fleet_sight_role" {
  name     = "fleet_sight"
  login    = true
  password = var.postgresql_fleet_sight_password

  depends_on = [
    azurerm_postgresql_flexible_server.pg,
    azurerm_postgresql_flexible_server_configuration.pg_config,
    azurerm_postgresql_flexible_server_database.fleet_sight,
    azurerm_postgresql_flexible_server_firewall_rule.local_ips,
    azurerm_private_dns_zone.postgresql_dns_zone,
    azurerm_private_dns_zone_virtual_network_link.postgresql_dns_link,
    azurerm_subnet.postgresql_subnet,
    azurerm_private_endpoint.postgresql_private_endpoint,
  ]
}

resource "postgresql_schema" "fleet_sight_schema" {
  name  = "fleet_sight"
  owner = postgresql_role.fleet_sight_role.name
}

resource "postgresql_grant" "fleet_sight_role_database" {
  database    = azurerm_postgresql_flexible_server_database.fleet_sight.name
  role        = postgresql_role.fleet_sight_role.name
  schema      = postgresql_schema.fleet_sight_schema.name
  object_type = "database"
  privileges = [
    "CONNECT"
  ]
}

resource "postgresql_extension" "postgis" {
  name     = "postgis"
  database = azurerm_postgresql_flexible_server_database.fleet_sight.name

  depends_on = [
    azurerm_postgresql_flexible_server.pg,
    azurerm_postgresql_flexible_server_configuration.pg_config,
    azurerm_postgresql_flexible_server_database.fleet_sight,
    azurerm_postgresql_flexible_server_firewall_rule.local_ips,
    azurerm_private_dns_zone.postgresql_dns_zone,
    azurerm_private_dns_zone_virtual_network_link.postgresql_dns_link,
    azurerm_subnet.postgresql_subnet,
    azurerm_private_endpoint.postgresql_private_endpoint,
  ]
}
