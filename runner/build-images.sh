#!/usr/bin/env bash
# Constrói as imagens de execução dos desafios no daemon Docker do host.
# O serviço runner sobe containers a partir delas via o socket montado.
# Uso: bash runner/build-images.sh
set -euo pipefail
cd "$(dirname "$0")"

docker build -t desafio-js images/js
docker build -t desafio-python images/python
docker build -t desafio-java images/java
docker build -t desafio-go images/go
# A do Kotlin usa o gson.jar da pasta do Java, então o contexto é a pasta images.
docker build -t desafio-kotlin -f kotlin/Dockerfile images

echo "==> Imagens prontas: desafio-js, desafio-python, desafio-java, desafio-go, desafio-kotlin"
