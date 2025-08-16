
###
### WITTER 
###

FROM eclipse-temurin:21

RUN mkdir /opt/witter
COPY server/target/witter-1.0-SNAPSHOT.jar /opt/witter
COPY docker/config-docker.json /opt/explain
COPY docker/logging-docker.json /opt/explain

EXPOSE 80

CMD ["java", "-cp", "/opt/witter/witter-1.0-SNAPSHOT.jar", "com.shutdownhook.witter.App", "/opt/witter/config-docker.json"]




