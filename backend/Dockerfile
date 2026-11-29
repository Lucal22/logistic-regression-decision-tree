# Estágio 1: Build da aplicação com Maven e Java 21
FROM maven:3.9.9-eclipse-temurin-21-alpine AS build
WORKDIR /app

# Copia o pom.xml e baixa as dependências primeiro (otimiza cache de build)
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copia o código-fonte e gera o .jar (pulando testes no build de produção)
COPY src ./src
RUN mvn clean package -DskipTests

# Estágio 2: Imagem final leve para execução
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Copia apenas o .jar gerado no estágio anterior
COPY --from=build /app/target/*.jar app.jar

# Expõe a porta padrão (Render/Koyeb injetam a variável PORT automaticamente)
EXPOSE 8080

# Limita a memória heap (-Xmx350m) para rodar com folga nos 512 MB gratuitos
ENTRYPOINT ["java", "-Xmx350m", "-Xss256k", "-Dserver.port=${PORT:8080}", "-jar", "app.jar"]