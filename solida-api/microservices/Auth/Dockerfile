# Contexte de build attendu : la racine solida-api/, pour que les
# projets de shared/ soient accessibles.
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Les .csproj d'abord : tant qu'ils ne changent pas, Docker réutilise
# le cache de restauration et évite de retélécharger les paquets.
COPY shared/Shared.Common/Shared.Common.csproj shared/Shared.Common/
COPY shared/Shared.Contracts/Shared.Contracts.csproj shared/Shared.Contracts/
COPY microservices/Auth/Auth.Domain/Auth.Domain.csproj microservices/Auth/Auth.Domain/
COPY microservices/Auth/Auth.Application/Auth.Application.csproj microservices/Auth/Auth.Application/
COPY microservices/Auth/Auth.Infrastructure/Auth.Infrastructure.csproj microservices/Auth/Auth.Infrastructure/
COPY microservices/Auth/Auth.API/Auth.API.csproj microservices/Auth/Auth.API/

RUN dotnet restore microservices/Auth/Auth.API/Auth.API.csproj

COPY shared/ shared/
COPY microservices/Auth/ microservices/Auth/

RUN dotnet publish microservices/Auth/Auth.API/Auth.API.csproj \
    -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

# wget sert au healthcheck déclaré dans docker-compose.
RUN apt-get update \
    && apt-get install -y --no-install-recommends wget \
    && rm -rf /var/lib/apt/lists/*

# Utilisateur non privilégié : un service exposé ne tourne pas en root.
RUN useradd -m -u 1001 solida
USER solida

COPY --from=build /app/publish .

EXPOSE 8080
ENTRYPOINT ["dotnet", "Auth.API.dll"]
