FROM eclipse-temurin:25-jdk-noble AS build
WORKDIR /app

COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN ./mvnw dependency:go-offline -B

COPY src ./src
RUN ./mvnw clean package -DskipTests

FROM eclipse-temurin:25-jre-noble
WORKDIR /app

RUN groupadd -r store && useradd -r -u 1001 -g store store

COPY --from=build --chown=store:store /app/target/*.jar app.jar

USER store

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]