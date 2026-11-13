import os
import socket

from flask import Flask, jsonify

app = Flask(__name__)

VERSION = os.environ.get("APP_VERSION", "1.0")


@app.route("/")
def home():
    # Shows which version and which container answered the request
    return jsonify(version=VERSION, hostname=socket.gethostname())


@app.route("/health")
def health():
    # Docker calls this to check if the app is alive.
    # Set SIMULATE_UNHEALTHY=true to pretend the app is broken.
    if os.environ.get("SIMULATE_UNHEALTHY") == "true":
        return jsonify(status="unhealthy"), 500
    return jsonify(status="healthy"), 200
