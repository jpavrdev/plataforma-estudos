FROM golang:1.24-alpine
RUN adduser -D -u 1000 runner && mkdir -p /app /tmp/gocache /tmp/gopath && chown -R runner:runner /app /tmp
WORKDIR /app
COPY harness.go .
RUN go build -o /usr/local/bin/harness harness.go && rm harness.go
USER runner
ENTRYPOINT ["harness"]
