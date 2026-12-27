FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src src
RUN mvn -B -q package

FROM eclipse-temurin:21-jre
COPY --from=build /src/target/doc-api-search.jar /doc-api-search.jar
USER 1000
ENTRYPOINT ["java", "-jar", "/doc-api-search.jar"]
