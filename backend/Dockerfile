# Etapa 1: compila el jar con Maven y Java 21
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B dependency:go-offline -q
COPY src ./src
RUN mvn -B package -DskipTests -q

# Etapa 2: imagen liviana solo con el JRE y el jar
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --no-create-home spring
COPY --from=build /app/target/*.jar app.jar
USER spring

# Render define PORT; en local se usa 8080 (ver server.port en application.properties)
ENV PORT=8080
# El plan free de Render tiene 512 MB: limitamos el heap a una fracción de la memoria del contenedor
ENV JAVA_OPTS="-XX:MaxRAMPercentage=75 -XX:+UseSerialGC"
EXPOSE 8080

ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]
