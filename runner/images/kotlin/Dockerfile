# Image that runs Kotlin challenges (same protocol as the other images). Build it
# from runner/images, where it shares Gson with the Java image:
#   docker build -t desafio-kotlin -f kotlin/Dockerfile runner/images
FROM alpine:3.21 AS kotlin
ARG KOTLIN_VERSION=2.5.0
ARG KOTLIN_SHA256=eed3e0c994d7588d27f74e80c5623a97118006d78ed2c5bb756af97903815a27
RUN apk add --no-cache curl unzip \
    && curl -fsSL -o /tmp/kotlin.zip \
       "https://github.com/JetBrains/kotlin/releases/download/v${KOTLIN_VERSION}/kotlin-compiler-${KOTLIN_VERSION}.zip" \
    && echo "${KOTLIN_SHA256}  /tmp/kotlin.zip" | sha256sum -c - \
    && unzip -q /tmp/kotlin.zip -d /opt \
    && rm /tmp/kotlin.zip

FROM eclipse-temurin:21-jdk AS build
COPY java/lib/gson.jar /opt/gson.jar
COPY kotlin/Harness.java kotlin/Driver.java /build/
RUN javac -encoding UTF-8 -cp /opt/gson.jar -d /build/classes /build/Harness.java /build/Driver.java

# Only the compiler and the runtime jars survive: the harness and the driver are
# already compiled, so the image needs a JRE, not a JDK.
FROM eclipse-temurin:21-jre
COPY --from=kotlin /opt/kotlinc/build.txt /opt/kotlinc/build.txt
COPY --from=kotlin /opt/kotlinc/lib/kotlin-compiler.jar /opt/kotlinc/lib/kotlin-compiler.jar
COPY --from=kotlin /opt/kotlinc/lib/kotlin-stdlib.jar /opt/kotlinc/lib/kotlin-stdlib.jar
COPY --from=kotlin /opt/kotlinc/lib/kotlin-reflect.jar /opt/kotlinc/lib/kotlin-reflect.jar
COPY --from=kotlin /opt/kotlinc/lib/annotations-13.0.jar /opt/kotlinc/lib/annotations-13.0.jar
COPY --from=kotlin /opt/kotlinc/lib/kotlinx-coroutines-core-jvm.jar /opt/kotlinc/lib/kotlinx-coroutines-core-jvm.jar
COPY --from=build /opt/gson.jar /opt/gson.jar
COPY --from=build /build/classes /opt/harness
RUN useradd -m -u 1001 runner
USER runner
ENTRYPOINT ["java", "-XX:+UseSerialGC", "-XX:+PerfDisableSharedMem", "-Xmx128m", "-cp", "/opt/harness:/opt/gson.jar", "Harness"]
