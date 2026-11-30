
# ==========================================
# ETAPA 1: CONSTRUCCIÓN DEL BACKEND
# ==========================================
FROM eclipse-temurin:21-jdk AS build

WORKDIR /app

# Copiar el proyecto Spring Boot
COPY . .

# Dar permisos al Maven Wrapper
RUN chmod +x mvnw

# Compilar y generar el JAR
RUN ./mvnw clean package -DskipTests

# ==========================================
# ETAPA 2: EJECUCIÓN DEL BACKEND
# ==========================================
FROM eclipse-temurin:21-jre

WORKDIR /app

# Copiar el JAR generado
COPY --from=build /app/target/Styket-0.0.1-SNAPSHOT.jar app.jar

# Puerto de Spring Boot
EXPOSE 8080

# Iniciar aplicación
ENTRYPOINT ["java", "-jar", "app.jar"]
