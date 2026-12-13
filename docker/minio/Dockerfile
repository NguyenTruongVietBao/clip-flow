# syntax=docker/dockerfile:1
FROM golang:1.25-alpine@sha256:1ae0735f00daffa3aaf1363a5184c0d2dc55c78e3db4ec70241cdac97bf84b59 AS build-base
ENV CGO_ENABLED=0 GOBIN=/out

FROM build-base AS build-server
RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=cache,target=/root/.cache/go-build \
    go install github.com/minio/minio@v0.0.0-20251015172955-9e49d5e7a648

FROM build-base AS build-client
RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=cache,target=/root/.cache/go-build \
    go install github.com/minio/mc@v0.0.0-20250813083541-7394ce0dd2a8

FROM alpine:3.23@sha256:469c9ea410b9215eaee7976ba6c0639039b444be8e5d638f7abbada189971eb2 AS server
COPY --from=build-server /out/minio /usr/local/bin/minio

FROM alpine:3.23@sha256:469c9ea410b9215eaee7976ba6c0639039b444be8e5d638f7abbada189971eb2 AS client
COPY --from=build-client /out/mc /usr/local/bin/mc
