# L'extension qui permet à Terraform de piloter Docker
terraform {
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "docker" {
  host = "npipe:////./pipe/docker_engine" # Docker Desktop sur Windows
}

# Le mot de passe, fourni dans un fichier séparé
variable "db_password" {
  type      = string
  sensitive = true
}

# Le modèle utilisé pour créer le conteneur
resource "docker_image" "postgres" {
  name = "postgres:17-alpine"
}

# Le stockage qui conserve les données
resource "docker_volume" "db_data" {
  name = "minishop-db-data"
}

# La base de données en fonctionnement
resource "docker_container" "db" {
  name  = "minishop-db"
  image = docker_image.postgres.image_id

  env = [
    "POSTGRES_DB=minishop",
    "POSTGRES_USER=minishop",
    "POSTGRES_PASSWORD=${var.db_password}"
  ]

  ports {
    internal = 5432
    external = 5433 # port utilisé sur ton PC
  }

  volumes {
    volume_name    = docker_volume.db_data.name
    container_path = "/var/lib/postgresql/data"
  }
}