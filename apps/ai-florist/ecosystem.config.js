module.exports = {
  apps: [{
    name: "ai-florist",
    script: "npm",
    args: "start", // اجرای دستور start
    instances: 1,
    autorestart: true,
    watch: false,
    exec_mode: "fork",
    env: {
      NODE_ENV: "production",
      PORT: 3003,
      HOSTNAME: "0.0.0.0",
      NODE_TLS_REJECT_UNAUTHORIZED: "0"
    }
  }]
};
