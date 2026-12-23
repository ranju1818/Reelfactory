FROM mcr.microsoft.com/playwright:v1.63.0-noble
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
RUN mkdir -p /data/projects /opt/voices && chown -R pwuser:pwuser /data /app /opt/voices
USER pwuser
ENV RF_HOME=/data/projects RF_HOST=0.0.0.0 PORT=4600 RF_VOICES=/opt/voices
# the free voice and listener, about 630 MB, so nobody waits for them on the first reel
RUN node bin/rf.mjs voices install
EXPOSE 4600
HEALTHCHECK --interval=30s --timeout=5s CMD node -e "fetch('http://127.0.0.1:4600/healthz').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["node", "bin/rf.mjs", "studio"]
