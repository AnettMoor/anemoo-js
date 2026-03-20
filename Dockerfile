FROM nginx:latest
COPY index.html /usr/share/nginx/html/index.html
COPY A1 /usr/share/nginx/html/A1
COPY A2 /usr/share/nginx/html/A2