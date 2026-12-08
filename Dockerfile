FROM nginx:1.27-alpine

LABEL org.opencontainers.image.title="YEdit" \
      org.opencontainers.image.description="Browser-based editor for the FydeY language family" \
      org.opencontainers.image.licenses="Apache-2.0"

COPY tools/nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html /usr/share/nginx/html/index.html
COPY assets/ /usr/share/nginx/html/assets/
COPY src/ /usr/share/nginx/html/src/
COPY libraries/ /usr/share/nginx/html/libraries/
COPY include/ /usr/share/nginx/html/include/
COPY python/ /usr/share/nginx/html/python/

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/ || exit 1
