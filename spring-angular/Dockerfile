FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY .mvn .mvn
COPY mvnw pom.xml ./
COPY src src
COPY frontend frontend
RUN chmod +x mvnw && ./mvnw -B -Pweb verify

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/finanzuhu-1.0.0.jar app.jar
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app/app.jar"]
