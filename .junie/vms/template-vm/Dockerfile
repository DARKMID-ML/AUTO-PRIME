FROM registry.jetbrains.team/p/junie-cli/containers/demo-base:2

RUN apt-get update \
    && apt-get install -y --no-install-recommends openjdk-17-jdk-headless \
    && rm -rf /var/lib/apt/lists/*

RUN npm install --global pnpm@11.28.5